import { Router } from "express";
import * as pharmacyController from "./pharmacy.controller.js";
import { pharmacyGuard } from "../../../shared/guards/pharmacy.guard.js";
import { adminGuard } from "../../../shared/guards/admin.guard.js";
import upload from "../../../shared/middleware/multer.midleware.js";

const router = Router();

router.get("/", pharmacyController.getAllPharmacies);

router.get("/me/profile", pharmacyGuard, pharmacyController.getProfile);
router.put(
  "/me/profile",
  pharmacyGuard,
  upload.single("image"),
  pharmacyController.updateProfile,
);

// Admin management — "/admin/all" precedes "/:id" so it isn't captured by it.
router.get("/admin/all", adminGuard, pharmacyController.getAllPharmaciesAdmin);
router.post(
  "/",
  adminGuard,
  upload.single("image"),
  pharmacyController.addPharmacy,
);
router.put(
  "/:id",
  adminGuard,
  upload.single("image"),
  pharmacyController.editPharmacy,
);
router.patch("/:id/status", adminGuard, pharmacyController.togglePharmacyStatus);
router.patch("/:id/verify", adminGuard, pharmacyController.togglePharmacyVerify);

router.get("/:id", pharmacyController.getPharmacyById);

export default router;
