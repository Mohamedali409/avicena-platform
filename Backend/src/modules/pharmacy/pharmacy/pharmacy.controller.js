import { successResponse } from "../../../shared/utils/ApiResponse.js";
import catchAsync from "../../../shared/utils/catchAsync.js";
import * as pharmacyService from "./pharmacy.service.js";

const getAllPharmacies = catchAsync(async (req, res) => {
  const pharmacies = await pharmacyService.getAllPharmacies();
  successResponse(res, "The Pharmacies list.", { pharmacies });
});

const getPharmacyById = catchAsync(async (req, res) => {
  const pharmacy = await pharmacyService.getPharmacyById(req.params.id);
  successResponse(res, "The Pharmacy Data", { pharmacy });
});

const getProfile = catchAsync(async (req, res) => {
  const pharmacy = await pharmacyService.getProfile(req.pharmacyId);
  successResponse(res, "The pharmacy profile.", { pharmacy });
});

const updateProfile = catchAsync(async (req, res) => {
  const pharmacy = await pharmacyService.updatePharmacyProfile(
    req.pharmacyId,
    req.body,
    req.file,
  );
  successResponse(res, "The profile update successfully.", { pharmacy });
});

// ── Admin management ──────────────────────────────────
const getAllPharmaciesAdmin = catchAsync(async (req, res) => {
  const pharmacies = await pharmacyService.getAllPharmaciesAdmin();
  successResponse(res, "All pharmacies (admin)", { pharmacies });
});

const addPharmacy = catchAsync(async (req, res) => {
  const pharmacy = await pharmacyService.addPharmacy(req.body, req.file);
  successResponse(res, "Pharmacy created success", { pharmacy }, 201);
});

const editPharmacy = catchAsync(async (req, res) => {
  const pharmacy = await pharmacyService.editPharmacy(
    req.params.id,
    req.body,
    req.file,
  );
  successResponse(res, "Pharmacy updated success", { pharmacy });
});

const togglePharmacyStatus = catchAsync(async (req, res) => {
  await pharmacyService.togglePharmacyStatus(req.params.id);
  successResponse(res, "Pharmacy account status updated success");
});

const togglePharmacyVerify = catchAsync(async (req, res) => {
  await pharmacyService.togglePharmacyVerify(req.params.id);
  successResponse(res, "Pharmacy verification updated success");
});

export {
  getAllPharmacies,
  getPharmacyById,
  getProfile,
  updateProfile,
  getAllPharmaciesAdmin,
  addPharmacy,
  editPharmacy,
  togglePharmacyStatus,
  togglePharmacyVerify,
};
