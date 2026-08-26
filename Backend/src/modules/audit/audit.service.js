import * as auditRepository from "./audit.repository.js";

const logAudit = async ({
  actorId = null,
  actorRole,
  actorEmail = null,
  action,
  resourceType,
  resourceId = null,
  description = "",
  metadata = {},
  req = null,
  success = true,
}) => {
  try {
    await auditRepository.createLog({
      actorId,
      actorRole,
      actorEmail,
      action,
      resourceType,
      resourceId,
      description,
      metadata,
      ip: req?.ip || req?.headers?.["x-forwarded-for"] || null,
      userAgent: req?.headers?.["user-agent"] || null,
      success,
    });
  } catch (err) {
    console.error("[audit] failed to write audit log:", err.message);
  }
};

const getAuditLogs = async (query) => {
  const {
    actorRole,
    action,
    resourceType,
    actorId,
    resourceId,
    from,
    to,
    page = 1,
    limit = 50,
  } = query;
  const filter = {};
  if (actorRole) filter.actorRole = actorRole;
  if (action) filter.action = action;
  if (resourceType) filter.resourceType = resourceType;
  if (actorId) filter.actorId = actorId;
  if (resourceId) filter.resourceId = resourceId;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
  const [logs, total] = await Promise.all([
    auditRepository.findLogs({ filter, page: pageNum, limit: limitNum }),
    auditRepository.countLogs(filter),
  ]);
  return {
    logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum),
    },
  };
};

export { logAudit, getAuditLogs };
