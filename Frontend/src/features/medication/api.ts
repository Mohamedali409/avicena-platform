import { api } from "@/lib/api/client";

// Patient medication schedules (reminders). Mirrors /api/v1/pharmacy/medication.
const BASE = "/api/v1/pharmacy/medication";

export interface MedicationSchedule {
  _id: string;
  name: string;
  dosage?: string;
  times: string[]; // ["08:00","20:00"]
  startDate: string;
  days: number;
  reportId?: string | null;
  active: boolean;
  createdAt: string;
}

export interface NewMedication {
  name: string;
  dosage?: string;
  times: string[];
  days?: number;
  startDate?: string;
}

// GET /  → { schedules }
export const getMedications = async (): Promise<MedicationSchedule[]> => {
  const { data } = await api.get(BASE);
  return (data.schedules ?? []) as MedicationSchedule[];
};

// POST /  { medications: [...], channels? }
export const createMedications = async (
  medications: NewMedication[],
  channels?: { inApp?: boolean; email?: boolean },
) => {
  const { data } = await api.post(BASE, { medications, channels });
  return data;
};

// POST /from-report/:reportId  { dosesPerDay? }
export const createFromReport = async (
  reportId: string,
  dosesPerDay?: number,
) => {
  const { data } = await api.post(`${BASE}/from-report/${reportId}`, {
    dosesPerDay,
  });
  return data;
};

// PATCH /:id/stop
export const stopMedication = async (id: string) => {
  await api.patch(`${BASE}/${id}/stop`);
};
