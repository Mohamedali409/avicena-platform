import { Router } from "express";
import * as labOrderController from "./labOrder.controller.js";
import { authGuard } from "../../../shared/guards/auth.guard.js";
import { labGuard } from "../../../shared/guards/lab.guard.js";

const router = Router();

// ── Patient ───────────────────────────────────────────────
router.post("/", authGuard, labOrderController.createOrder);
router.get("/my", authGuard, labOrderController.getMyOrders);
router.get("/my/:id", authGuard, labOrderController.getMyOrder);
router.patch("/my/:id/cancel", authGuard, labOrderController.cancelOrder);

// ── Lab ───────────────────────────────────────────────────
router.get("/lab", labGuard, labOrderController.getLabOrders);
router.get("/lab/:id", labGuard, labOrderController.getLabOrder);
router.patch("/lab/:id/status", labGuard, labOrderController.updateStatus);

export default router;
