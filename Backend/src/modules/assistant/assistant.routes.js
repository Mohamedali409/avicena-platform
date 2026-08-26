import { Router } from "express";
import * as assistantController from "./assistant.controller.js";
import { authGuard } from "../../shared/guards/auth.guard.js";
import upload from "../../shared/middleware/multer.midleware.js";
import { assistantLimiter } from "../../shared/middleware/rate-limit.middleware.js";

const router = Router();

router.use(authGuard, assistantLimiter);

// Start a new triage conversation.
router.post("/session", assistantController.newSession);

// Send a message in an existing (or brand-new) session.
router.post("/message", assistantController.sendMessage);

// Upload a photo of a prescription/lab request; the assistant extracts
// medication/test names and matches nearby pharmacies/labs.
router.post(
  "/analyze-document",
  upload.single("document"),
  assistantController.analyzeDocument,
);

// Explicit booking confirmation for one of the assistant's recommended
// doctors — never done automatically by the assistant itself.
router.post("/confirm-booking", assistantController.confirmBooking);

export default router;
