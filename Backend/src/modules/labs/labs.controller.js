import { successResponse } from "../../shared/utils/ApiResponse.js";
import catchAsync from "../../shared/utils/catchAsync.js";
import * as labService from "./labs.service.js";

const getAllLabs = catchAsync(async (req, res) => {
  const labs = await labService.getAllLabs();
  successResponse(res, "Get All Labs", { labs });
});

const getLabById = catchAsync(async (req, res) => {
  const lab = await labService.getLabById(req.params.id);
  successResponse(res, "Done get labe ", { lab });
});

const getLabProfile = catchAsync(async (req, res) => {
  const lab = await labService.getLabProfile(req.labId);
  successResponse(res, "Deon get labe profile ", { lab });
});

const updateLabeProfile = catchAsync(async (req, res) => {
  await labService.updateLabeProfile(req.labId, req.body, req.file);
  successResponse(res, "Done update profile ");
});

// add lab by admin
const addLab = catchAsync(async (req, res) => {
  await labService.addLab(req.body, req.file);
  successResponse(res, "Done create lab account", {}, 201);
});

// ── Admin management ──────────────────────────────────
const getAllLabsAdmin = catchAsync(async (req, res) => {
  const labs = await labService.getAllLabsAdmin();
  successResponse(res, "All labs (admin)", { labs });
});

const editLab = catchAsync(async (req, res) => {
  const lab = await labService.editLab(req.params.id, req.body, req.file);
  successResponse(res, "Lab updated success", { lab });
});

const toggleLabStatus = catchAsync(async (req, res) => {
  await labService.toggleLabStatus(req.params.id);
  successResponse(res, "Lab account status updated success");
});

const toggleLabVerify = catchAsync(async (req, res) => {
  await labService.toggleLabVerify(req.params.id);
  successResponse(res, "Lab verification updated success");
});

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
