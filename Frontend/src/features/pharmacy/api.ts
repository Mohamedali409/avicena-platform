import { api } from "@/lib/api/client";

// Pharmacy domain — base `/api/v1/pharmacy`. Auth is the httpOnly cookie
// (role must be "pharmacy"). Responses are flat: read `data.<key>` directly.

export interface PharmacyProfile {
  _id: string;
  pharmacyName: string;
  ownerName?: string;
  email: string;
  phone?: string;
  image?: string;
  address?: { line1?: string; line2?: string; city?: string };
  licenseNumber?: string;
  description?: string;
  isActive?: boolean;
  workingHours?: { from?: string; to?: string };
  delivery?: { available?: boolean; fee?: number; minOrder?: number; etaMinutes?: number };
  pickup?: { available?: boolean };
  rating?: { average?: number; count?: number };
}

export interface InventoryItem {
  _id: string;
  price: number;
  stock: number;
  isAvailable: boolean;
  productId?: {
    _id: string;
    name: string;
    barcode?: string;
    activeIngredient?: string;
    category?: string;
    strength?: string;
    manufacturer?: string;
    image?: string;
  };
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export interface OrderPharmacy {
  _id: string;
  pharmacyName?: string;
  image?: string;
  phone?: string;
  address?: { line1?: string; line2?: string; city?: string };
  workingHours?: { from?: string; to?: string };
  delivery?: { available?: boolean; fee?: number; etaMinutes?: number; minOrder?: number };
}

export interface Order {
  _id: string;
  orderNumber: string;
  pharmacyId?: OrderPharmacy | string;
  userId?: { _id: string; name?: string; email?: string } | string;
  items: { productId?: string; name: string; price: number; qty: number; lineTotal: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  fulfillment: { method: "delivery" | "pickup"; address?: { line1?: string; city?: string; phone?: string } };
  payment: { method: "cod" | "online"; status: "pending" | "paid" | "failed" | "refunded" };
  status: OrderStatus;
  statusHistory?: { status: string; at: string; note?: string }[];
  createdAt: string;
}

// ── Profile ────────────────────────────────────────────
export const getPharmacyProfile = async (): Promise<PharmacyProfile> => {
  const { data } = await api.get("/api/v1/pharmacy/me/profile");
  return data.pharmacy as PharmacyProfile;
};

export const updatePharmacyProfile = async (
  form: FormData,
): Promise<PharmacyProfile> => {
  const { data } = await api.put("/api/v1/pharmacy/me/profile", form);
  return data.pharmacy as PharmacyProfile;
};

// ── Inventory ──────────────────────────────────────────
export const listInventory = async (
  page = 1,
  limit = 50,
): Promise<{ items: InventoryItem[]; total: number }> => {
  const { data } = await api.get("/api/v1/pharmacy/inventory/me", {
    params: { page, limit },
  });
  return { items: (data.items ?? []) as InventoryItem[], total: data.total ?? 0 };
};

export interface AddItemInput {
  productId?: string;
  barcode?: string;
  name?: string;
  price: number;
  stock?: number;
  isAvailable?: boolean;
  activeIngredient?: string;
  category?: string;
  strength?: string;
  manufacturer?: string;
}

export const addInventoryItem = async (input: AddItemInput) => {
  const { data } = await api.post("/api/v1/pharmacy/inventory/me/items", input);
  return data.item as InventoryItem;
};

export const removeInventoryItem = async (productId: string) => {
  await api.delete(`/api/v1/pharmacy/inventory/me/items/${productId}`);
};

// Excel import (field name "file"). Two-step: preview → apply.
export interface ImportPreview {
  batchId: string;
  mode: "upsert" | "replace";
  total: number;
  sample: Record<string, unknown>[];
  errors: { row: number; reason: string }[];
}

export const previewImport = async (
  file: File,
  mode: "upsert" | "replace" = "upsert",
): Promise<ImportPreview> => {
  const form = new FormData();
  form.append("file", file);
  form.append("mode", mode);
  const { data } = await api.post(
    "/api/v1/pharmacy/inventory/me/import/preview",
    form,
  );
  return data as ImportPreview;
};

export const applyImport = async (
  file: File,
  batchId: string,
  mode: "upsert" | "replace" = "upsert",
) => {
  const form = new FormData();
  form.append("file", file);
  form.append("batchId", batchId);
  form.append("mode", mode);
  const { data } = await api.post(
    "/api/v1/pharmacy/inventory/me/import/apply",
    form,
  );
  return data.batch;
};

// ── Orders (pharmacy side) ─────────────────────────────
export const getPharmacyOrders = async (
  status?: OrderStatus,
): Promise<Order[]> => {
  const { data } = await api.get("/api/v1/pharmacy/order/pharmacy", {
    params: status ? { status } : undefined,
  });
  return (data.orders ?? []) as Order[];
};

export const getPharmacyOrder = async (id: string): Promise<Order> => {
  const { data } = await api.get(`/api/v1/pharmacy/order/pharmacy/${id}`);
  return data.order as Order;
};

export const updateOrderStatus = async (
  id: string,
  status: OrderStatus,
  note?: string,
) => {
  const { data } = await api.patch(
    `/api/v1/pharmacy/order/pharmacy/${id}/status`,
    { status, note },
  );
  return data.order as Order;
};

// ── Patient side ───────────────────────────────────────

export interface PublicPharmacy {
  _id: string;
  pharmacyName: string;
  image?: string;
  address?: { line1?: string; city?: string };
  rating?: { average?: number; count?: number };
  delivery?: { available?: boolean; fee?: number; minOrder?: number; etaMinutes?: number };
  workingHours?: { from?: string; to?: string };
}

export const listPharmacies = async (): Promise<PublicPharmacy[]> => {
  const { data } = await api.get("/api/v1/pharmacy");
  return (data.pharmacies ?? []) as PublicPharmacy[];
};

// A medicine match at a specific pharmacy.
export interface MatchRow {
  pharmacy: { _id: string; pharmacyName: string; delivery?: { fee?: number; minOrder?: number } };
  product: { _id: string; name: string; activeIngredient?: string; requiresPrescription?: boolean };
  price: number;
  stock: number;
  inventoryId: string;
}

export interface MedicineSearchResult {
  query: string;
  available: MatchRow[];
  alternatives: MatchRow[];
}

// GET /inventory/search?medicine= → pharmacies that have it + alternatives.
export const searchMedicine = async (
  medicine: string,
): Promise<MedicineSearchResult> => {
  const { data } = await api.get("/api/v1/pharmacy/inventory/search", {
    params: { medicine },
  });
  return {
    query: data.query ?? medicine,
    available: (data.available ?? []) as MatchRow[],
    alternatives: (data.alternatives ?? []) as MatchRow[],
  };
};

export interface ReportSearchItem {
  medicine: string;
  dosage?: string;
  duration?: string;
  available: MatchRow[];
  alternatives: MatchRow[];
}

// GET /inventory/report/:reportId → per-medicine availability for a report.
export const searchByReport = async (
  reportId: string,
): Promise<ReportSearchItem[]> => {
  const { data } = await api.get(`/api/v1/pharmacy/inventory/report/${reportId}`);
  return (data.items ?? []) as ReportSearchItem[];
};

export interface CreateOrderInput {
  pharmacyId: string;
  items: { productId: string; qty: number }[];
  fulfillment: {
    method: "delivery" | "pickup";
    address?: { line1?: string; line2?: string; city?: string; phone?: string };
  };
  payment: { method: "cod" | "online" };
  couponCode?: string;
  reportId?: string;
}

export const createOrder = async (
  input: CreateOrderInput,
): Promise<{ order: Order; paymentSession: { checkoutUrl?: string } | null }> => {
  const { data } = await api.post("/api/v1/pharmacy/order", input);
  return { order: data.order as Order, paymentSession: data.paymentSession ?? null };
};

export const getMyOrders = async (): Promise<Order[]> => {
  const { data } = await api.get("/api/v1/pharmacy/order/my");
  return (data.orders ?? []) as Order[];
};

export const getMyOrder = async (id: string): Promise<Order> => {
  const { data } = await api.get(`/api/v1/pharmacy/order/my/${id}`);
  return data.order as Order;
};

export const cancelMyOrder = async (id: string, reason = "") => {
  const { data } = await api.patch(`/api/v1/pharmacy/order/my/${id}/cancel`, {
    reason,
  });
  return data.order as Order;
};

// ── Applications (public submit + admin review) ────────

export interface PharmacyApplication {
  _id: string;
  pharmacyName: string;
  ownerName: string;
  email: string;
  phone: string;
  address?: { line1?: string; line2?: string; city?: string };
  licenseNumber: string;
  description?: string;
  status: "pending" | "approved" | "rejected";
  rejectReason?: string;
  createdAt: string;
}

// POST /applications — public, multipart (documents file optional).
export const submitApplication = async (form: FormData) => {
  const { data } = await api.post("/api/v1/pharmacy/applications", form);
  return data.application as PharmacyApplication;
};

export const listApplications = async (): Promise<PharmacyApplication[]> => {
  const { data } = await api.get("/api/v1/pharmacy/applications");
  return (data.applications ?? []) as PharmacyApplication[];
};

export const approveApplication = async (id: string) => {
  const { data } = await api.patch(
    `/api/v1/pharmacy/applications/${id}/approve`,
  );
  return data.application as PharmacyApplication;
};

export const rejectApplication = async (id: string, rejectReason: string) => {
  const { data } = await api.patch(
    `/api/v1/pharmacy/applications/${id}/reject`,
    { rejectReason },
  );
  return data.application as PharmacyApplication;
};

// ── Coupons (pharmacy) ─────────────────────────────────

export interface Coupon {
  _id: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  scope: string;
  minOrder?: number;
  maxDiscount?: number;
  validTo: string;
  maxUses?: number;
  maxUsesPerUser?: number;
  usedCount?: number;
  isActive?: boolean;
}

export interface CreateCouponInput {
  code: string;
  type: "percentage" | "fixed";
  value: number;
  validTo: string;
  minOrder?: number;
  maxDiscount?: number;
  maxUses?: number;
  maxUsesPerUser?: number;
  scope?: "all";
}

export const listCoupons = async (): Promise<Coupon[]> => {
  const { data } = await api.get("/api/v1/pharmacy/coupon");
  return (data.coupons ?? []) as Coupon[];
};

export const createCoupon = async (input: CreateCouponInput) => {
  const { data } = await api.post("/api/v1/pharmacy/coupon", input);
  return data.coupon as Coupon;
};

export const deleteCoupon = async (id: string) => {
  await api.delete(`/api/v1/pharmacy/coupon/${id}`);
};
