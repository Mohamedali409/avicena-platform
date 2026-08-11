import { successResponse } from "../../../shared/utils/ApiResponse.js";
import catchAsync from "../../../shared/utils/catchAsync.js";
import * as labOrderService from "./labOrder.service.js";

// ── Patient ───────────────────────────────────────────────
const createOrder = catchAsync(async (req, res) => {
  const order = await labOrderService.createOrder(req.userId, req.body);
  successResponse(res, "تم إنشاء طلب التحاليل", { order }, 201);
});

const getMyOrders = catchAsync(async (req, res) => {
  const orders = await labOrderService.getUserOrders(req.userId);
  successResponse(res, "طلباتي", { orders });
});

const getMyOrder = catchAsync(async (req, res) => {
  const order = await labOrderService.getOrder(req.params.id, {
    userId: req.userId,
  });
  successResponse(res, "تفاصيل الطلب", { order });
});

const cancelOrder = catchAsync(async (req, res) => {
  const order = await labOrderService.cancelOrder(
    req.userId,
    req.params.id,
    req.body.reason,
  );
  successResponse(res, "تم إلغاء الطلب", { order });
});

// ── Lab ───────────────────────────────────────────────────
const getLabOrders = catchAsync(async (req, res) => {
  const orders = await labOrderService.getLabOrders(req.labId, {
    status: req.query.status,
  });
  successResponse(res, "طلبات المعمل", { orders });
});

const getLabOrder = catchAsync(async (req, res) => {
  const order = await labOrderService.getOrder(req.params.id, {
    labId: req.labId,
  });
  successResponse(res, "تفاصيل الطلب", { order });
});

const updateStatus = catchAsync(async (req, res) => {
  const order = await labOrderService.updateStatus(
    req.labId,
    req.params.id,
    req.body.status,
    { note: req.body.note, resultUrl: req.body.resultUrl },
  );
  successResponse(res, "تم تحديث حالة الطلب", { order });
});

export {
  createOrder,
  getMyOrders,
  getMyOrder,
  cancelOrder,
  getLabOrders,
  getLabOrder,
  updateStatus,
};
