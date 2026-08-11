import ApiError from "../../../shared/utils/ApiError.js";
import * as labOrderRepository from "./labOrder.repository.js";
import * as labRepository from "../labs.repository.js";
import { getUserById } from "../../User/user.repository.js";
import { createNotification } from "../../notifications/notification.service.js";

const round = (n) => Math.round(n * 100) / 100;

const STATUS_LABEL = {
  pending: "قيد الانتظار",
  confirmed: "مؤكّد",
  sample_collected: "تم سحب العينة",
  completed: "مكتمل — النتائج جاهزة",
  cancelled: "ملغي",
  rejected: "مرفوض",
};

// Notifications type must be within the model enum → use "system".
const notify = (recipientId, recipientType, title, message, data = {}) =>
  createNotification({
    recipientId,
    recipientType,
    type: "system",
    title,
    message,
    data,
  }).catch(() => {});

// ── Create (patient) ──────────────────────────────────────
const createOrder = async (userId, body) => {
  const { labId, tests, fulfillment } = body;

  if (!labId) throw new ApiError("المعمل مطلوب", 400);
  if (!Array.isArray(tests) || !tests.length)
    throw new ApiError("اختر تحليلًا واحدًا على الأقل", 400);
  if (!fulfillment?.method)
    throw new ApiError("طريقة الاستلام مطلوبة", 400);

  const lab = await labRepository.findLabById(labId);
  if (!lab || !lab.isActive || !lab.isVerified)
    throw new ApiError("المعمل غير متاح", 404);

  // Validate requested tests against the lab's catalog (never trust client prices).
  const catalog = new Map((lab.tests || []).map((t) => [t.name, t]));
  const items = [];
  for (const requested of tests) {
    const name = typeof requested === "string" ? requested : requested?.name;
    const t = catalog.get(name);
    if (!t) throw new ApiError(`التحليل "${name}" غير متاح في هذا المعمل`, 400);
    items.push({ name: t.name, price: t.price, duration: t.duration || "" });
  }

  const subtotal = round(items.reduce((s, i) => s + (i.price || 0), 0));
  const total = subtotal;

  const user = await getUserById(userId);

  const order = await labOrderRepository.createOrder({
    userId,
    labId,
    tests: items,
    subtotal,
    total,
    fulfillment: {
      method: fulfillment.method === "home" ? "home" : "visit",
      address: fulfillment.address || {},
      scheduledDate: fulfillment.scheduledDate || "",
      scheduledTime: fulfillment.scheduledTime || "",
    },
    payment: { method: "cod", status: "pending" },
    status: "pending",
    statusHistory: [{ status: "pending", at: new Date() }],
    userData: user
      ? { _id: user._id, name: user.name, email: user.email, phone: user.phone }
      : {},
    labData: { _id: lab._id, name: lab.name, phone: lab.phone },
  });

  notify(
    lab._id,
    "lab",
    "طلب تحاليل جديد",
    `طلب جديد ${order.orderNumber} — ${items.length} تحليل`,
    { orderId: order._id },
  );
  notify(
    userId,
    "user",
    "تم استلام طلبك",
    `تم إنشاء طلب التحاليل ${order.orderNumber} بنجاح`,
    { orderId: order._id },
  );

  return order;
};

// ── Reads ─────────────────────────────────────────────────
const getUserOrders = (userId, opts) =>
  labOrderRepository.findByUser(userId, opts);

const getLabOrders = (labId, opts) =>
  labOrderRepository.findByLab(labId, opts);

const getOrder = async (id, { userId, labId } = {}) => {
  const order = await labOrderRepository.findById(id);
  if (!order) throw new ApiError("الطلب غير موجود", 404);
  if (userId && String(order.userId) !== String(userId))
    throw new ApiError("غير مصرح لك", 403);
  if (labId && String(order.labId._id || order.labId) !== String(labId))
    throw new ApiError("غير مصرح لك", 403);
  return order;
};

// ── Lab: advance status (accept/reject/collect/complete) ──
const VALID_STATUSES = [
  "confirmed",
  "sample_collected",
  "completed",
  "rejected",
];

const updateStatus = async (labId, orderId, status, { note, resultUrl } = {}) => {
  if (!VALID_STATUSES.includes(status))
    throw new ApiError("حالة غير صالحة", 400);

  const order = await labOrderRepository.findById(orderId);
  if (!order) throw new ApiError("الطلب غير موجود", 404);
  if (String(order.labId._id || order.labId) !== String(labId))
    throw new ApiError("غير مصرح لك", 403);

  const patch = {
    status,
    $push: { statusHistory: { status, at: new Date(), note: note || "" } },
  };
  if (status === "completed") {
    if (resultUrl) patch.resultUrl = resultUrl;
    if (order.payment.method === "cod") patch["payment.status"] = "paid";
  }

  const updated = await labOrderRepository.updateOrder(orderId, patch);

  notify(
    order.userId,
    "user",
    "تحديث حالة التحاليل",
    `طلبك ${order.orderNumber} أصبح: ${STATUS_LABEL[status] || status}`,
    { orderId: order._id, status },
  );

  return updated;
};

// ── Patient: cancel own order (before sample is collected) ──
const cancelOrder = async (userId, orderId, reason) => {
  const order = await labOrderRepository.findById(orderId);
  if (!order) throw new ApiError("الطلب غير موجود", 404);
  if (String(order.userId) !== String(userId))
    throw new ApiError("غير مصرح لك", 403);
  if (!["pending", "confirmed"].includes(order.status))
    throw new ApiError("لا يمكن إلغاء الطلب في هذه المرحلة", 400);

  const updated = await labOrderRepository.updateOrder(orderId, {
    status: "cancelled",
    cancelReason: reason || "",
    $push: {
      statusHistory: { status: "cancelled", at: new Date(), note: reason || "" },
    },
  });

  notify(
    order.labId._id || order.labId,
    "lab",
    "إلغاء طلب",
    `تم إلغاء الطلب ${order.orderNumber} من قبل المريض`,
    { orderId: order._id },
  );

  return updated;
};

export {
  createOrder,
  getUserOrders,
  getLabOrders,
  getOrder,
  updateStatus,
  cancelOrder,
};
