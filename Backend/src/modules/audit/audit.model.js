import mongoose from "mongoose";
import { AUDIT_ACTIONS, AUDIT_RESOURCES } from "./audit.constants.js";

const auditLogSchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, default: null },
    actorRole: { type: String, required: true, index: true },
    actorEmail: { type: String, default: null },
    action: { type: String, enum: Object.values(AUDIT_ACTIONS), required: true, index: true },
    resourceType: { type: String, enum: Object.values(AUDIT_RESOURCES), required: true, index: true },
    resourceId: { type: mongoose.Schema.Types.ObjectId, default: null, index: true },
    description: { type: String, default: "" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: null },
    userAgent: { type: String, default: null },
    success: { type: Boolean, default: true },
  },
  { timestamps: true },
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ actorRole: 1, action: 1, createdAt: -1 });

const AuditLog = mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
