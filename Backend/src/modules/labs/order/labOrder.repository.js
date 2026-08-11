import LabOrder from "./labOrder.model.js";

const createOrder = (data) => LabOrder.create(data);

const findById = (id) =>
  LabOrder.findById(id).populate("labId", "name image phone address");

const findByUser = (userId, { limit = 30, skip = 0 } = {}) =>
  LabOrder.find({ userId })
    .populate("labId", "name image phone address")
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip);

const findByLab = (labId, { status, limit = 50, skip = 0 } = {}) => {
  const filter = { labId };
  if (status) filter.status = status;
  return LabOrder.find(filter)
    .populate("userId", "name phone image")
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip);
};

const updateOrder = (id, data) =>
  LabOrder.findByIdAndUpdate(id, data, { new: true });

const getLabOrderCountDocuments = () => LabOrder.countDocuments();

export {
  createOrder,
  findById,
  findByUser,
  findByLab,
  updateOrder,
  getLabOrderCountDocuments,
};
