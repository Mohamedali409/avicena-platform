import { api } from "@/lib/api/client";

export type LabOrderStatus =
  | "pending"
  | "confirmed"
  | "sample_collected"
  | "completed"
  | "cancelled"
  | "rejected";

export interface LabOrderTest {
  name: string;
  price: number;
  duration?: string;
}

export interface LabOrderParty {
  _id?: string;
  name?: string;
  phone?: string;
  image?: string;
  email?: string;
}

export interface LabOrder {
  _id: string;
  orderNumber: string;
  userId: string | LabOrderParty;
  labId: string | LabOrderParty;
  tests: LabOrderTest[];
  subtotal: number;
  total: number;
  fulfillment: {
    method: "visit" | "home";
    address?: { line1?: string; city?: string; phone?: string };
    scheduledDate?: string;
    scheduledTime?: string;
  };
  payment?: { method?: string; status?: "pending" | "paid" };
  status: LabOrderStatus;
  resultUrl?: string;
  cancelReason?: string;
  userData?: LabOrderParty;
  labData?: LabOrderParty;
  createdAt: string;
}

export interface CreateLabOrderInput {
  labId: string;
  tests: string[];
  fulfillment: {
    method: "visit" | "home";
    address?: { line1?: string; city?: string; phone?: string };
    scheduledDate?: string;
    scheduledTime?: string;
  };
}

// ── Patient ───────────────────────────────────────────────
export const createLabOrder = async (input: CreateLabOrderInput): Promise<LabOrder> => {
  const { data } = await api.post("/api/lab-order", input);
  return data.order as LabOrder;
};

export const getMyLabOrders = async (): Promise<LabOrder[]> => {
  const { data } = await api.get("/api/lab-order/my");
  return (data.orders ?? []) as LabOrder[];
};

export const cancelLabOrder = async (id: string, reason?: string) => {
  await api.patch(`/api/lab-order/my/${id}/cancel`, { reason });
};

// ── Lab portal ────────────────────────────────────────────
export const getLabOrders = async (status?: string): Promise<LabOrder[]> => {
  const { data } = await api.get("/api/lab-order/lab", {
    params: status ? { status } : undefined,
  });
  return (data.orders ?? []) as LabOrder[];
};

export const updateLabOrderStatus = async (
  id: string,
  status: LabOrderStatus,
  extra?: { note?: string; resultUrl?: string },
) => {
  await api.patch(`/api/lab-order/lab/${id}/status`, { status, ...extra });
};

export const LAB_ORDER_STATUS: Record<
  LabOrderStatus,
  { label: string; cls: string; dot: string }
> = {
  pending: { label: "قيد الانتظار", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  confirmed: { label: "مؤكّد", cls: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
  sample_collected: { label: "تم سحب العينة", cls: "bg-teal-50 text-teal-700", dot: "bg-teal-500" },
  completed: { label: "مكتمل", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  cancelled: { label: "ملغي", cls: "bg-gray-100 text-gray-600", dot: "bg-gray-400" },
  rejected: { label: "مرفوض", cls: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
};
