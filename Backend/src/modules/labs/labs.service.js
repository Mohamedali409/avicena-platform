import {
  deleteCache,
  getCache,
  setCache,
} from "../../infrastructure/redis/cache.service.js";
import { uploadImage } from "../../infrastructure/storage/cloudinary.service.js";
import ApiError from "../../shared/utils/ApiError.js";
import bcrypt from "bcryptjs";
import validator from "validator";
import * as labRepository from "./labs.repository.js";

const parseMaybeJson = (value, fallback) => {
  if (value == null) return fallback;
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const getAllLabs = async () => {
  const cached = await getCache("labs:list");
  if (cached) return cached;
  const labs = await labRepository.findLabs();
  await setCache("labs:list", labs, 60);
  return labs;
};

const getLabById = async (labId) => {
  const lab = await labRepository.findLabById(labId);
  if (!lab) throw new ApiError("the lab not found", 404);
  return lab;
};

const getLabProfile = async (labId) => {
  const cached = await getCache(`lab:${labId}:profile`);
  if (cached) return cached;
  const lab = await labRepository.findLabById(labId);
  if (!lab) throw new ApiError("the lab profile not found", 404);
  await setCache(`lab:${labId}:profile`, lab, 120);
  return lab;
};

const updateLabeProfile = async (labId, body, imageFile) => {
  const { name, phone, address, workingHours } = body;
  const update = {
    name,
    phone,
    address: typeof address === "string" ? JSON.parse(address) : address,
    workingHours:
      typeof workingHours === "string"
        ? JSON.parse(workingHours)
        : workingHours,
  };
  if (imageFile)
    update.image = await uploadImage(imageFile.path, "avicena/labs");
  await labRepository.updateLab(labId, update);
  await deleteCache(`lab:${labId}:profile`);
};

// Admin : Add lab

const addLab = async (body, imageFile) => {
  const {
    name,
    email,
    password,
    phone,
    address,
    certifications,
    tests,
    workingHours,
  } = body;

  if (!name || !email || !password || !phone || !address)
    throw new ApiError("the filed is required", 400);

  if (!validator.isEmail(email))
    throw new ApiError("The email is not valid", 400);

  if (!password || password.length < 8)
    throw new ApiError("Password must be at least 8 characters", 400);

  const exists = await labRepository.findLabByEmail(email);
  if (exists) throw new ApiError("The email is used before", 409);

  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(password, salt);
  const imageUrl = imageFile
    ? await uploadImage(imageFile.path, "avicena/labs")
    : undefined;

  await labRepository.createLabeAccount({
    name,
    email,
    password: hashed,
    phone,
    image: imageUrl,
    address: parseMaybeJson(address, undefined),
    certifications: parseMaybeJson(certifications, []),
    tests: parseMaybeJson(tests, []),
    workingHours: parseMaybeJson(workingHours, undefined),
    // Admin-created accounts are trusted and usable immediately.
    isActive: true,
    isVerified: true,
  });

  await deleteCache("labs:list");
};

// ── Admin management ──────────────────────────────────
const getAllLabsAdmin = async () => {
  return labRepository.findAllLabs();
};

const editLab = async (labId, body, imageFile) => {
  const lab = await labRepository.findLabById(labId);
  if (!lab) throw new ApiError("The lab not found", 404);

  const { name, phone, address, workingHours, tests, certifications } = body;
  const update = {};
  if (name != null) update.name = name;
  if (phone != null) update.phone = phone;
  if (address != null) update.address = parseMaybeJson(address, undefined);
  if (workingHours != null)
    update.workingHours = parseMaybeJson(workingHours, undefined);
  if (tests != null) update.tests = parseMaybeJson(tests, undefined);
  if (certifications != null)
    update.certifications = parseMaybeJson(certifications, undefined);
  if (imageFile)
    update.image = await uploadImage(imageFile.path, "avicena/labs");

  const updated = await labRepository.updateLab(labId, update);
  await deleteCache("labs:list");
  await deleteCache(`lab:${labId}:profile`);
  return updated;
};

// Soft delete / restore — findLabs filters isActive, so a deactivated lab drops
// from the public listing while staying recoverable.
const toggleLabStatus = async (labId) => {
  const lab = await labRepository.findLabById(labId);
  if (!lab) throw new ApiError("The lab not found", 404);
  const updated = await labRepository.updateLab(labId, {
    isActive: !lab.isActive,
  });
  await deleteCache("labs:list");
  return updated;
};

const toggleLabVerify = async (labId) => {
  const lab = await labRepository.findLabById(labId);
  if (!lab) throw new ApiError("The lab not found", 404);
  const updated = await labRepository.updateLab(labId, {
    isVerified: !lab.isVerified,
  });
  await deleteCache("labs:list");
  return updated;
};

export {
  getAllLabs,
  getLabById,
  getLabProfile,
  updateLabeProfile,
  addLab,
  getAllLabsAdmin,
  editLab,
  toggleLabStatus,
  toggleLabVerify,
};
