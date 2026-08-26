import AuditLog from "./audit.model.js";

const createLog = (data) => AuditLog.create(data);

const findLogs = ({ filter, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;
  return AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit);
};

const countLogs = (filter) => AuditLog.countDocuments(filter);
const findLogById = (id) => AuditLog.findById(id);

export { createLog, findLogs, countLogs, findLogById };
