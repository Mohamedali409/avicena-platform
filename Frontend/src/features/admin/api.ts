import { api } from "@/lib/api/client";

// Admin console client. Mirrors /api/admin/* (adminGuard, cookie-based).
// Responses are `{ success, message, ...data }`.

export interface AdminDashboard {
  doctors: number;
  users: number;
  appointments: number;
  consultations: number;
  reports: number;
  labs: number;
  pharmacies: number;
  pharmacyOrders: number;
  lastAppointment: Array<Record<string, unknown>>;
  lastConsultation: Array<Record<string, unknown>>;
}

// GET /api/admin/dashboard → { doshData }  (note: backend key is "doshData")
export const getAdminDashboard = async (): Promise<AdminDashboard> => {
  const { data } = await api.get("/api/admin/dashboard");
  return (data.doshData ?? data.data) as AdminDashboard;
};

// ── Doctors ────────────────────────────────────────────
export interface AdminDoctor {
  _id: string;
  doctorName: string;
  email?: string;
  specialization?: string;
  degree?: string;
  expertise?: string;
  about?: string;
  phone?: string;
  fees?: number;
  consultation_fees?: number;
  available?: boolean;
  isActive?: boolean;
  image?: string;
  address?: { line1?: string; line2?: string; city?: string };
}

export const getAdminDoctors = async (): Promise<AdminDoctor[]> => {
  const { data } = await api.get("/api/admin/doctors");
  return (data.doctors ?? []) as AdminDoctor[];
};

// POST /api/admin/doctors — multipart (image + JSON address/start_booked)
export const addAdminDoctor = async (fd: FormData) => {
  await api.post("/api/admin/doctors", fd);
};

export const removeAdminDoctor = async (docId: string) => {
  await api.delete("/api/admin/doctors", { data: { docId } });
};

export const toggleDoctorAvailability = async (docId: string) => {
  await api.patch("/api/admin/doctors/availability", { docId });
};

// PUT /api/admin/doctors — multipart; FormData must carry docId + fields.
export const editAdminDoctor = async (fd: FormData) => {
  await api.put("/api/admin/doctors", fd);
};

// Soft delete / restore (flips isActive).
export const toggleDoctorStatus = async (docId: string) => {
  await api.patch("/api/admin/doctors/status", { docId });
};

// ── Users ──────────────────────────────────────────────
export interface AdminUser {
  _id: string;
  name?: string;
  email: string;
  phone?: string;
  image?: string;
  isActive?: boolean;
  isVerified?: boolean;
  createdAt?: string;
}

export const getAdminUsers = async (): Promise<AdminUser[]> => {
  const { data } = await api.get("/api/admin/users");
  return (data.users ?? []) as AdminUser[];
};

export const toggleUserStatus = async (userId: string) => {
  await api.patch("/api/admin/users/status", { userId });
};

// ── Appointments ───────────────────────────────────────
export interface AdminAppointment {
  _id: string;
  userId: string;
  docId: string;
  userData?: { name?: string };
  docData?: { doctorName?: string };
  slotDate: string;
  slotTime: string;
  amount: number;
  cancelled: boolean;
  isCompleted: boolean;
}

export const getAdminAppointments = async (): Promise<AdminAppointment[]> => {
  const { data } = await api.get("/api/admin/appointment");
  return (data.appointments ?? []) as AdminAppointment[];
};

export const cancelAdminAppointment = async (appointmentId: string) => {
  await api.patch("/api/admin/appointment/cancel", { appointmentId });
};

export const completeAdminAppointment = async (a: AdminAppointment) => {
  await api.patch("/api/admin/appointment/complete", {
    appointmentId: a._id,
    userId: a.userId,
    docId: a.docId,
  });
};

// ── Reports ────────────────────────────────────────────
export interface AdminReport {
  _id: string;
  userData?: { name?: string; email?: string; phone?: string };
  docData?: { doctorName?: string; specialization?: string };
  complaint?: string;
  examination?: string;
  diagnosis: string;
  treatment?: Array<{ name: string; dosage?: string; duration?: string }>;
  notes?: string;
  nextVisit?: string;
  createdAt: string;
}

export const getAdminReports = async (): Promise<AdminReport[]> => {
  const { data } = await api.get("/api/admin/reports");
  return (data.reports ?? []) as AdminReport[];
};

export const deleteAdminReport = async (reportId: string) => {
  await api.delete("/api/admin/report", { data: { reportId } });
};

// ── Labs ───────────────────────────────────────────────
export interface AdminLab {
  _id: string;
  name: string;
  email?: string;
  phone?: string;
  image?: string;
  address?: { line1?: string; line2?: string; city?: string };
  isVerified?: boolean;
  isActive?: boolean;
}

// Public list (active only) — kept for compatibility.
export const getAdminLabs = async (): Promise<AdminLab[]> => {
  const { data } = await api.get("/api/lab");
  return (data.labs ?? []) as AdminLab[];
};

// Admin list — every lab incl. inactive/unverified.
export const getAdminLabsAll = async (): Promise<AdminLab[]> => {
  const { data } = await api.get("/api/lab/admin/all");
  return (data.labs ?? []) as AdminLab[];
};

export const addAdminLab = async (fd: FormData) => {
  await api.post("/api/lab", fd);
};

export const editAdminLab = async (id: string, fd: FormData) => {
  await api.put(`/api/lab/${id}`, fd);
};

export const toggleLabStatus = async (id: string) => {
  await api.patch(`/api/lab/${id}/status`);
};

export const toggleLabVerify = async (id: string) => {
  await api.patch(`/api/lab/${id}/verify`);
};

// ── Pharmacies (admin accounts) ────────────────────────
export interface AdminPharmacy {
  _id: string;
  pharmacyName: string;
  ownerName?: string;
  email?: string;
  phone?: string;
  licenseNumber?: string;
  description?: string;
  image?: string;
  address?: { line1?: string; line2?: string; city?: string };
  isVerified?: boolean;
  isActive?: boolean;
}

export const getAdminPharmacies = async (): Promise<AdminPharmacy[]> => {
  const { data } = await api.get("/api/v1/pharmacy/admin/all");
  return (data.pharmacies ?? []) as AdminPharmacy[];
};

export const addAdminPharmacy = async (fd: FormData) => {
  await api.post("/api/v1/pharmacy", fd);
};

export const editAdminPharmacy = async (id: string, fd: FormData) => {
  await api.put(`/api/v1/pharmacy/${id}`, fd);
};

export const togglePharmacyStatus = async (id: string) => {
  await api.patch(`/api/v1/pharmacy/${id}/status`);
};

export const togglePharmacyVerify = async (id: string) => {
  await api.patch(`/api/v1/pharmacy/${id}/verify`);
};
