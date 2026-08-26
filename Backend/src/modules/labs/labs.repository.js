import Lab from "./labs.model.js";

const createLabeAccount = (data) => {
  return Lab.create(data);
};

const findLabByEmail = (email) => {
  return Lab.findOne({ email }).select("+password");
};

const getLabCountDocuments = () => {
  return Lab.countDocuments();
};

const findLabs = () => {
  return Lab.find({ isActive: true }).select("-password");
};

// Admin listing — every lab regardless of isActive/isVerified.
const findAllLabs = () => {
  return Lab.find().select("-password").sort({ createdAt: -1 });
};

const findLabById = (labId) => {
  return Lab.findById(labId).select("-password");
};

const updateLab = (labId, data) => {
  return Lab.findByIdAndUpdate(labId, data, { new: true });
};

const findNearbyWithTest = (lng, lat, testName, maxDistanceMeters = 15000) =>
  Lab.find({
    isActive: true,
    isVerified: true,
    "tests.name": { $regex: testName, $options: "i" },
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: [lng, lat] },
        $maxDistance: maxDistanceMeters,
      },
    },
  })
    .select("-password")
    .limit(10);

export {
  createLabeAccount,
  findLabByEmail,
  getLabCountDocuments,
  findLabs,
  findAllLabs,
  findLabById,
  updateLab,
  findNearbyWithTest,
};
