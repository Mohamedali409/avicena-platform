import mongoose from "mongoose";
import Inventory from "./inventory.model.js";
import ImportBatch from "./import-batch.model.js";

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ── Public catalog with availability ──────────────────────
// Aggregates Inventory → Pharmacy + Product, groups by product, and returns
// the cheapest offer plus the list of pharmacies stocking it. Filterable by
// free-text, category, governorate (pharmacy city) and a specific pharmacy.
const catalog = async ({
  q,
  category,
  governorate,
  pharmacyId,
  rx,
  limit = 12,
  skip = 0,
} = {}) => {
  const match = { isAvailable: true, stock: { $gt: 0 } };
  if (pharmacyId && mongoose.isValidObjectId(pharmacyId))
    match.pharmacyId = new mongoose.Types.ObjectId(pharmacyId);

  const pipeline = [
    { $match: match },
    {
      $lookup: {
        from: "pharmacies",
        localField: "pharmacyId",
        foreignField: "_id",
        as: "pharmacy",
      },
    },
    { $unwind: "$pharmacy" },
    { $match: { "pharmacy.isActive": true } },
    ...(governorate ? [{ $match: { "pharmacy.address.city": governorate } }] : []),
    {
      $lookup: {
        from: "products",
        localField: "productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    { $match: { "product.isActive": true } },
    ...(category ? [{ $match: { "product.category": category } }] : []),
    ...(typeof rx === "boolean"
      ? [{ $match: { "product.requiresPrescription": rx } }]
      : []),
    ...(q
      ? [
          {
            $match: {
              $or: [
                { "product.name": { $regex: escapeRegex(q), $options: "i" } },
                {
                  "product.activeIngredient": {
                    $regex: escapeRegex(q),
                    $options: "i",
                  },
                },
              ],
            },
          },
        ]
      : []),
    {
      $group: {
        _id: "$productId",
        product: { $first: "$product" },
        minPrice: { $min: "$price" },
        maxPrice: { $max: "$price" },
        offers: {
          $push: {
            pharmacyId: "$pharmacy._id",
            pharmacyName: "$pharmacy.pharmacyName",
            city: "$pharmacy.address.city",
            image: "$pharmacy.image",
            price: "$price",
            stock: "$stock",
            delivery: "$pharmacy.delivery.available",
          },
        },
      },
    },
    { $addFields: { pharmacyCount: { $size: "$offers" } } },
    {
      $project: {
        minPrice: 1,
        maxPrice: 1,
        offers: 1,
        pharmacyCount: 1,
        "product._id": 1,
        "product.name": 1,
        "product.activeIngredient": 1,
        "product.category": 1,
        "product.strength": 1,
        "product.manufacturer": 1,
        "product.image": 1,
        "product.description": 1,
        "product.referencePrice": 1,
        "product.requiresPrescription": 1,
      },
    },
    { $sort: { "product.name": 1 } },
    {
      $facet: {
        items: [{ $skip: skip }, { $limit: limit }],
        meta: [{ $count: "total" }],
      },
    },
  ];

  const [res] = await Inventory.aggregate(pipeline);
  return { items: res?.items ?? [], total: res?.meta?.[0]?.total ?? 0 };
};

const upsert = (pharmacyId, productId, data) =>
  Inventory.findOneAndUpdate(
    { pharmacyId, productId },
    { $set: data },
    { new: true, upsert: true, setDefaultsOnInsert: true },
  );

const findByPharmacy = (pharmacyId, { limit = 50, skip = 0, q } = {}) => {
  const query = Inventory.find({ pharmacyId })
    .populate("productId")
    .sort({ updatedAt: -1 })
    .limit(limit)
    .skip(skip);
  return query;
};

const countByPharmacy = (pharmacyId) =>
  Inventory.countDocuments({ pharmacyId });

const findOne = (pharmacyId, productId) =>
  Inventory.findOne({ pharmacyId, productId });

const findById = (id) => Inventory.findById(id).populate("productId");

const removeItem = (pharmacyId, productId) =>
  Inventory.findOneAndDelete({ pharmacyId, productId });

// Pharmacies that currently stock a given product (available + in stock).
const findPharmaciesStocking = (productIds) =>
  Inventory.find({
    productId: { $in: productIds },
    isAvailable: true,
    stock: { $gt: 0 },
  })
    .populate("productId")
    .populate("pharmacyId", "-password");

// Atomically decrement stock; only succeeds if enough stock remains.
const decrementStock = (pharmacyId, productId, qty) =>
  Inventory.findOneAndUpdate(
    { pharmacyId, productId, stock: { $gte: qty } },
    { $inc: { stock: -qty } },
    { new: true },
  );

const incrementStock = (pharmacyId, productId, qty) =>
  Inventory.findOneAndUpdate(
    { pharmacyId, productId },
    { $inc: { stock: qty } },
    { new: true },
  );

// Deactivate every inventory row of a pharmacy NOT touched by a batch
// (used by "replace" mode).
const deactivateMissing = (pharmacyId, batchId) =>
  Inventory.updateMany(
    { pharmacyId, lastBatchId: { $ne: batchId } },
    { $set: { isAvailable: false } },
  );

// ── Import batches ────────────────────────────────────────
const createBatch = (data) => ImportBatch.create(data);
const updateBatch = (id, data) =>
  ImportBatch.findByIdAndUpdate(id, data, { new: true });
const findBatchesByPharmacy = (pharmacyId) =>
  ImportBatch.find({ pharmacyId }).sort({ createdAt: -1 }).limit(30);

export {
  catalog,
  upsert,
  findByPharmacy,
  countByPharmacy,
  findOne,
  findById,
  removeItem,
  findPharmaciesStocking,
  decrementStock,
  incrementStock,
  deactivateMissing,
  createBatch,
  updateBatch,
  findBatchesByPharmacy,
};
