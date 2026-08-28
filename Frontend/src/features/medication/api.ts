import { api } from "@/lib/api/client";

// Patient medication schedules (reminders). Mirrors /api/v1/pharmacy/medication.
const BASE = "/api/v1/pharmacy/medication";

// One medicine, flattened from its parent schedule for display. `scheduleId`
// is the parent doc (stopping targets the whole schedule/prescription).
export interface MedicationSchedule {
  _id: string; // the medication sub-doc id (unique per row)
  scheduleId: string;
  name: string;
  dosage?: string;
  times: string[]; // ["08:00","20:00"]
  takenToday: string[]; // subset of `times` marked taken today
  startDate: string;
  days: number;
  reportId?: string | null;
  active: boolean;
  createdAt: string;
}

export interface IntakeEntry {
  date: string;
  medName: string;
  time: string;
  taken: boolean;
}

const todayStr = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

// Raw backend shape: a schedule groups several medications.
interface RawMed {
  _id?: string;
  name: string;
  dosage?: string;
  times?: string[];
  startDate?: string;
  days?: number;
}
interface RawSchedule {
  _id: string;
  medications?: RawMed[];
  intake?: IntakeEntry[];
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

// GET /  → { schedules } — each schedule groups medications; flatten to one
// display row per medicine (carrying the parent id for the stop action).
export const getMedications = async (): Promise<MedicationSchedule[]> => {
  const { data } = await api.get(BASE);
  const schedules = (data.schedules ?? []) as RawSchedule[];
  const today = todayStr();
  return schedules.flatMap((s, si) =>
    (s.medications ?? []).map((m, mi) => ({
      _id: m._id ?? `${s._id}:${si}:${mi}`,
      scheduleId: s._id,
      name: m.name,
      dosage: m.dosage,
      times: m.times ?? [],
      takenToday: (s.intake ?? [])
        .filter((x) => x.date === today && x.medName === m.name && x.taken)
        .map((x) => x.time),
      startDate: m.startDate ?? s.createdAt,
      days: m.days ?? 0,
      reportId: s.reportId ?? null,
      active: s.active,
      createdAt: s.createdAt,
    })),
  );
};

// PATCH /:id/dose — mark a dose taken/not for today.
export const logDose = async (
  scheduleId: string,
  medName: string,
  time: string,
  taken: boolean,
) => {
  await api.patch(`${BASE}/${scheduleId}/dose`, {
    date: todayStr(),
    medName,
    time,
    taken,
  });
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
