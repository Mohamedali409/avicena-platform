// Additive pharmacies seed — demo pharmacies across governorates + a shared
// product catalog + per-pharmacy inventory (the many-to-many that powers the
// public products page: one product is stocked by several pharmacies at
// different prices). Idempotent & self-cleaning: it removes the demo
// pharmacies (ph<i>@avicena.com) and fully rebuilds Product + Inventory.
//   node src/seed.pharmacies.js        (or: npm run seed:pharmacies)
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Pharmacy from "./modules/pharmacy/pharmacy/pharmacy.model.js";
import Product from "./modules/pharmacy/products/product.model.js";
import Inventory from "./modules/pharmacy/inventory/inventory.model.js";
import Coupon from "./modules/pharmacy/coupon/coupon.model.js";
import Order from "./modules/pharmacy/order/order.model.js";
import User from "./modules/User/user.model.js";
import { GOVERNORATES } from "./shared/taxonomy.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;
const IMAGES = [
  IMG("photo-1587854692152-cbe660dbde88"),
  IMG("photo-1576602976047-174e57a47881"),
  IMG("photo-1631549916768-4119b2e5f926"),
  IMG("photo-1585435557343-3b092031a831"),
];

const NAMES = [
  "صيدلية النور", "صيدلية الحياة", "صيدلية العزبي", "صيدلية سيف",
  "صيدلية رشدي", "صيدلية الدواء", "صيدلية المدينة", "صيدلية الشفاء",
  "صيدلية الرحمة", "صيدلية الأمل", "صيدلية النيل", "صيدلية الصحة",
];
const OWNERS = ["أحمد", "محمد", "سارة", "منى", "خالد", "هبة", "عمر", "دينا", "طارق", "ريم", "حسام", "ندى"];

const pick = (arr, i) => arr[i % arr.length];

const PRODUCT_IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=500&q=80`;
const MED_IMG = PRODUCT_IMG("photo-1584308666744-24d5c474f2ae"); // pills
const MED_IMG2 = PRODUCT_IMG("photo-1550572017-edd951b55104"); // bottle

// ── Shared product catalog ─────────────────────────────────
// referencePrice is the "list" price; each pharmacy's price varies around it.
const PRODUCTS = [
  { barcode: "6221010000011", name: "بانادول إكسترا", activeIngredient: "باراسيتامول + كافيين", category: "مسكنات وخافض حرارة", strength: "500مج", manufacturer: "GSK", referencePrice: 25 },
  { barcode: "6221010000028", name: "بروفين", activeIngredient: "إيبوبروفين", category: "مسكنات وخافض حرارة", strength: "400مج", manufacturer: "Abbott", referencePrice: 30 },
  { barcode: "6221010000035", name: "كتافلام", activeIngredient: "ديكلوفيناك بوتاسيوم", category: "مسكنات وخافض حرارة", strength: "50مج", manufacturer: "Novartis", referencePrice: 28 },
  { barcode: "6221010000042", name: "أوميز", activeIngredient: "أوميبرازول", category: "الجهاز الهضمي", strength: "20مج", manufacturer: "Dr. Reddy's", referencePrice: 45 },
  { barcode: "6221010000059", name: "أنتينال", activeIngredient: "نيفوروكسازيد", category: "الجهاز الهضمي", strength: "200مج", manufacturer: "Amoun", referencePrice: 22 },
  { barcode: "6221010000066", name: "بوسكوبان", activeIngredient: "هيوسين بوتيل برومايد", category: "الجهاز الهضمي", strength: "10مج", manufacturer: "Sanofi", referencePrice: 26 },
  { barcode: "6221010000073", name: "زيرتك", activeIngredient: "سيتيريزين", category: "الحساسية والجيوب", strength: "10مج", manufacturer: "UCB", referencePrice: 35 },
  { barcode: "6221010000080", name: "كلاريتين", activeIngredient: "لوراتادين", category: "الحساسية والجيوب", strength: "10مج", manufacturer: "Bayer", referencePrice: 38 },
  { barcode: "6221010000097", name: "فيتامين سي 1000", activeIngredient: "حمض الأسكوربيك", category: "الفيتامينات والمكملات", strength: "1000مج", manufacturer: "Eva Pharma", referencePrice: 40 },
  { barcode: "6221010000103", name: "فيتامين د 50000", activeIngredient: "كوليكالسيفيرول", category: "الفيتامينات والمكملات", strength: "50000 وحدة", manufacturer: "Medical Union", referencePrice: 60 },
  { barcode: "6221010000110", name: "أوميجا 3 بلس", activeIngredient: "زيت السمك", category: "الفيتامينات والمكملات", strength: "1000مج", manufacturer: "SEDICO", referencePrice: 75 },
  { barcode: "6221010000127", name: "سنتروم", activeIngredient: "فيتامينات ومعادن متعددة", category: "الفيتامينات والمكملات", strength: "قرص", manufacturer: "Pfizer", referencePrice: 120 },
  { barcode: "6221010000134", name: "أموكسيل", activeIngredient: "أموكسيسيلين", category: "مضادات حيوية", strength: "500مج", manufacturer: "GSK", referencePrice: 55, requiresPrescription: true },
  { barcode: "6221010000141", name: "أوجمنتين", activeIngredient: "أموكسيسيلين + حمض كلافولانيك", category: "مضادات حيوية", strength: "1جم", manufacturer: "GSK", referencePrice: 95, requiresPrescription: true },
  { barcode: "6221010000158", name: "زيثروماكس", activeIngredient: "أزيثرومايسين", category: "مضادات حيوية", strength: "500مج", manufacturer: "Pfizer", referencePrice: 90, requiresPrescription: true },
  { barcode: "6221010000165", name: "جلوكوفاج", activeIngredient: "ميتفورمين", category: "السكري", strength: "850مج", manufacturer: "Merck", referencePrice: 30, requiresPrescription: true },
  { barcode: "6221010000172", name: "كونكور", activeIngredient: "بيسوبرولول", category: "الضغط والقلب", strength: "5مج", manufacturer: "Merck", referencePrice: 48, requiresPrescription: true },
  { barcode: "6221010000189", name: "كونكور بلس", activeIngredient: "بيسوبرولول + هيدروكلوروثيازيد", category: "الضغط والقلب", strength: "10مج", manufacturer: "Merck", referencePrice: 62, requiresPrescription: true },
  { barcode: "6221010000196", name: "فنتولين بخاخ", activeIngredient: "سالبوتامول", category: "الصدر والجهاز التنفسي", strength: "100مكجم", manufacturer: "GSK", referencePrice: 33 },
  { barcode: "6221010000202", name: "بروسبان شراب", activeIngredient: "خلاصة أوراق اللبلاب", category: "الصدر والجهاز التنفسي", strength: "100مل", manufacturer: "Engelhard", referencePrice: 44 },
  { barcode: "6221010000219", name: "بيبانثين كريم", activeIngredient: "ديكسبانثينول", category: "العناية بالبشرة", strength: "30جم", manufacturer: "Bayer", referencePrice: 50 },
  { barcode: "6221010000226", name: "كريم فيوسيدين", activeIngredient: "حمض الفيوسيديك", category: "العناية بالبشرة", strength: "15جم", manufacturer: "Leo Pharma", referencePrice: 32 },
  { barcode: "6221010000233", name: "سيريلاك قمح باللبن", activeIngredient: "حبوب أطفال", category: "الأم والطفل", strength: "350جم", manufacturer: "Nestlé", referencePrice: 85 },
  { barcode: "6221010000240", name: "نان أوبتي برو 2", activeIngredient: "حليب صناعي", category: "الأم والطفل", strength: "400جم", manufacturer: "Nestlé", referencePrice: 165 },
  { barcode: "6221010000257", name: "قطرة أوبتكس للعين", activeIngredient: "محلول ملحي متوازن", category: "العناية بالعين", strength: "10مل", manufacturer: "Jamjoom", referencePrice: 29 },
  { barcode: "6221010000264", name: "ديتول مطهر", activeIngredient: "كلوروكسيلينول", category: "العناية الشخصية", strength: "250مل", manufacturer: "Reckitt", referencePrice: 42 },
];

const buildPharmacies = () =>
  NAMES.map((name, i) => {
    const governorate = pick(GOVERNORATES, i);
    return {
      pharmacyName: name,
      ownerName: `${pick(OWNERS, i)} ${name.replace("صيدلية ", "")}`,
      email: `ph${i}@avicena.com`,
      password: "Pharmacy@1234",
      phone: `0109${String(9000000 + i).slice(-7)}`,
      image: pick(IMAGES, i),
      address: { line1: `شارع ${i + 1} - وسط البلد`, line2: name, city: governorate },
      licenseNumber: `PH-DEMO-${1000 + i}`,
      description: `${name} — خدمة سريعة وتوصيل للأدوية على مدار الساعة في ${governorate}.`,
      isVerified: true,
      isActive: true,
      location: { type: "Point", coordinates: [31.2 + i * 0.01, 30.0 + i * 0.01] },
      workingHours: { from: i % 3 === 0 ? "00:00" : "09:00", to: i % 3 === 0 ? "23:59" : "23:00" },
      delivery: { available: true, fee: 10 + (i % 3) * 5, radiusKm: 10, minOrder: 50, etaMinutes: 30 + (i % 4) * 10 },
      pickup: { available: i % 2 === 0 },
      rating: { average: Number((4.5 + (i % 5) / 10).toFixed(1)), count: 40 + i * 12 },
    };
  });

// Deterministic price near the reference (± a few pounds), rounded to .25 EGP.
const priceFor = (ref, phIdx, prodIdx) => {
  const delta = ((phIdx * 7 + prodIdx * 3) % 11) - 5; // -5 … +5
  return Math.max(5, Math.round((ref + delta) * 4) / 4);
};

const run = async () => {
  await connectDB();

  // ── Pharmacies (self-cleaning by demo email) ─────────────
  const del = await Pharmacy.deleteMany({ email: { $regex: /^ph\d+@avicena\.com$/ } });
  const list = buildPharmacies();
  for (const p of list) p.password = await bcrypt.hash(p.password, 10);
  const pharmacies = await Pharmacy.insertMany(list);

  // ── Product catalog (fully rebuilt) ──────────────────────
  await Promise.all([Product.deleteMany({}), Inventory.deleteMany({})]);
  const products = await Product.insertMany(
    PRODUCTS.map((p, j) => ({
      barcode: p.barcode,
      name: p.name,
      activeIngredient: p.activeIngredient,
      category: p.category,
      strength: p.strength,
      manufacturer: p.manufacturer,
      referencePrice: p.referencePrice,
      requiresPrescription: !!p.requiresPrescription,
      image: j % 2 === 0 ? MED_IMG : MED_IMG2,
      isActive: true,
    })),
  );

  // ── Inventory: each product stocked by a rotating subset of pharmacies ──
  // Guarantees every product is available in ≥3 pharmacies, that different
  // pharmacies carry different assortments, and prices differ per pharmacy.
  const N = pharmacies.length;
  const rows = [];
  products.forEach((prod, j) => {
    const count = 3 + (j % (N - 3)); // 3 … N-1 pharmacies per product
    for (let k = 0; k < count; k++) {
      const i = (j + k) % N; // rotating start keeps assortments varied
      const ref = PRODUCTS[j].referencePrice;
      rows.push({
        pharmacyId: pharmacies[i]._id,
        productId: prod._id,
        price: priceFor(ref, i, j),
        stock: 15 + ((i + j) % 10) * 8,
        isAvailable: true,
      });
    }
  });
  await Inventory.insertMany(rows);

  // ── Sample coupon + order (for the pharmacy portal demo) ─
  await Coupon.deleteMany({ code: "NOOR10" });
  const validTo = new Date();
  validTo.setMonth(validTo.getMonth() + 3);
  await Coupon.create({
    pharmacyId: pharmacies[0]._id,
    code: "NOOR10",
    type: "percentage",
    value: 10,
    scope: "all",
    minOrder: 50,
    maxDiscount: 50,
    validTo,
    maxUses: 100,
    maxUsesPerUser: 3,
    isActive: true,
  });

  const patient = await User.findOne({ email: "mohamed@test.com", role: "patient" });
  const firstStock = rows.filter((r) => String(r.pharmacyId) === String(pharmacies[0]._id)).slice(0, 2);
  if (patient && firstStock.length >= 2) {
    await Order.deleteMany({ userId: patient._id, pharmacyId: pharmacies[0]._id });
    const items = firstStock.map((r) => {
      const prod = products.find((p) => String(p._id) === String(r.productId));
      return { productId: r.productId, name: prod?.name ?? "منتج", price: r.price, qty: 2, lineTotal: r.price * 2 };
    });
    const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
    const deliveryFee = 15;
    await Order.create({
      userId: patient._id,
      pharmacyId: pharmacies[0]._id,
      items,
      subtotal,
      discount: 0,
      deliveryFee,
      total: subtotal + deliveryFee,
      fulfillment: { method: "delivery", address: { line1: "مصر الجديدة", city: "القاهرة", phone: "01012345678" } },
      payment: { method: "cod", status: "pending" },
      status: "pending",
      statusHistory: [{ status: "pending", at: new Date() }],
    });
  }

  console.log(`✅ Pharmacies seeded — removed ${del.deletedCount} old demo, inserted ${pharmacies.length}`);
  console.log(`💊 Catalog: ${products.length} products · ${rows.length} inventory rows (avg ${(rows.length / products.length).toFixed(1)} pharmacies/product)`);
  console.log("   Login: ph0@avicena.com … ph11@avicena.com / Pharmacy@1234");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Pharmacies seed failed:", err);
  process.exit(1);
});
