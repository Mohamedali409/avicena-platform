import bcrypt from "bcrypt";
import validator from "validator";
import {
  deleteCache,
  getCache,
  setCache,
} from "../../../infrastructure/redis/cache.service.js";
import { uploadImage } from "../../../infrastructure/storage/cloudinary.service.js";
import ApiError from "../../../shared/utils/ApiError.js";
import { queuePharmacyWelcomeEmail } from "../../../infrastructure/queue/email.queue.js";
import * as pharmacyRepository from "./pharmacy.repository.js";

const hashPassword = async (plain) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

const parseMaybeJson = (value, fallback) => {
  if (value == null) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch (error) {
    return fallback;
  }
};

const getAllPharmacies = () => pharmacyRepository.getAllPharmacies();

const getPharmacyById = async (id) => {
  const pharmacy = await pharmacyRepository.findPharmacyById(id);
  if (!pharmacy) throw new ApiError("The Pharmacy not found.", 404);
  return pharmacy;
};

const getProfile = async (pharmacyId) => {
  const pharmacy = await pharmacyRepository.findPharmacyById(pharmacyId);
  if (!pharmacy) throw new ApiError("The Pharmacy Profile is required.", 404);
  return pharmacy;
};

const updatePharmacyProfile = async (pharmacyId, body, imageFile) => {
  const {
    pharmacyName,
    phone,
    licenseNumber,
    address,
    workingHours,
    delivery,
    pickup,
    location,
  } = body;
  const update = {};
  if (pharmacyName != null) update.pharmacyName = pharmacyName;
  if (phone != null) update.phone = phone;
  if (licenseNumber != null) update.licenseNumber = licenseNumber;
  if (address != null) update.address = parseMaybeJson(address, undefined);
  if (workingHours != null)
    update.workingHours = parseMaybeJson(workingHours, undefined);
  if (delivery != null) update.delivery = parseMaybeJson(delivery, undefined);
  if (pickup != null) update.pickup = parseMaybeJson(pickup, undefined);
  if (location != null) update.location = parseMaybeJson(location, undefined);

  if (imageFile)
    update.image = await uploadImage(imageFile.path, "avicena/pharmacies");

  const updated = await pharmacyRepository.updatePharmacy(pharmacyId, update);
  await deleteCache("pharmacies:list");
  return updated;
};

// ── Admin management ──────────────────────────────────
const getAllPharmaciesAdmin = () => pharmacyRepository.getAllPharmaciesAdmin();

const addPharmacy = async (body, imageFile) => {
  const {
    pharmacyName,
    ownerName,
    email,
    password,
    phone,
    licenseNumber,
    address,
    description,
    workingHours,
    delivery,
  } = body;

  if (
    !pharmacyName ||
    !ownerName ||
    !email ||
    !password ||
    !phone ||
    !licenseNumber ||
    !address
  )
    throw new ApiError("All fields are required.", 400);

  if (!validator.isEmail(email))
    throw new ApiError("The email is not valid", 400);

  if (password.length < 8)
    throw new ApiError("Password must be at least 8 characters", 400);

  const exists = await pharmacyRepository.findPharmacyByEmail(email);
  if (exists) throw new ApiError("This email is used before.", 409);

  const hashed = await hashPassword(password);
  const imageUrl = imageFile
    ? await uploadImage(imageFile.path, "avicena/pharmacies")
    : undefined;

  const pharmacy = await pharmacyRepository.createPharmacy({
    pharmacyName,
    ownerName,
    email,
    password: hashed,
    phone,
    licenseNumber,
    image: imageUrl,
    description: description || "",
    address: parseMaybeJson(address, undefined),
    workingHours: parseMaybeJson(workingHours, undefined),
    delivery: parseMaybeJson(delivery, undefined),
  });

  await deleteCache("pharmacies:list");
  return pharmacy;
};

const editPharmacy = async (id, body, imageFile) => {
  const pharmacy = await pharmacyRepository.findPharmacyById(id);
  if (!pharmacy) throw new ApiError("The Pharmacy not found.", 404);

  const {
    pharmacyName,
    ownerName,
    phone,
    licenseNumber,
    address,
    description,
    workingHours,
    delivery,
  } = body;

  const update = {};
  if (pharmacyName != null) update.pharmacyName = pharmacyName;
  if (ownerName != null) update.ownerName = ownerName;
  if (phone != null) update.phone = phone;
  if (licenseNumber != null) update.licenseNumber = licenseNumber;
  if (description != null) update.description = description;
  if (address != null) update.address = parseMaybeJson(address, undefined);
  if (workingHours != null)
    update.workingHours = parseMaybeJson(workingHours, undefined);
  if (delivery != null) update.delivery = parseMaybeJson(delivery, undefined);
  if (imageFile)
    update.image = await uploadImage(imageFile.path, "avicena/pharmacies");

  const updated = await pharmacyRepository.updatePharmacy(id, update);
  await deleteCache("pharmacies:list");
  return updated;
};

const togglePharmacyStatus = async (id) => {
  const pharmacy = await pharmacyRepository.findPharmacyById(id);
  if (!pharmacy) throw new ApiError("The Pharmacy not found.", 404);
  const updated = await pharmacyRepository.updatePharmacy(id, {
    isActive: !pharmacy.isActive,
  });
  await deleteCache("pharmacies:list");
  return updated;
};

const togglePharmacyVerify = async (id) => {
  const pharmacy = await pharmacyRepository.findPharmacyById(id);
  if (!pharmacy) throw new ApiError("The Pharmacy not found.", 404);
  const updated = await pharmacyRepository.updatePharmacy(id, {
    isVerified: !pharmacy.isVerified,
  });
  await deleteCache("pharmacies:list");
  return updated;
};

export {
  getAllPharmacies,
  getPharmacyById,
  updatePharmacyProfile,
  getProfile,
  getAllPharmaciesAdmin,
  addPharmacy,
  editPharmacy,
  togglePharmacyStatus,
  togglePharmacyVerify,
};
