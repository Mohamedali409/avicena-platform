import * as auditService from "./audit.service.js";
import { successResponse } from "../../shared/utils/ApiResponse.js";
import catchAsync from "../../shared/utils/catchAsync.js";

const getAuditLogs = catchAsync(async (req, res) => {
  const data = await auditService.getAuditLogs(req.query);
  successResponse(res, "Audit logs fetched successfully.", data);
});

export { getAuditLogs };
