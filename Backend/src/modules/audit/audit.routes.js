import { Router } from "express";
import * as auditController from "./audit.controller.js";
import { adminGuard } from "../../shared/guards/admin.guard.js";

const router = Router();
router.get("/", adminGuard, auditController.getAuditLogs);

export default router;
