"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getMedications,
  createMedications,
  stopMedication,
  logDose,
  type MedicationSchedule,
} from "@/features/medication/api";

const field =
  "w-full rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-body-md outline-none focus:border-primary";

// doses/day → default reminder times
const DEFAULT_TIMES: Record<number, string[]> = {
  1: ["09:00"],
  2: ["09:00", "21:00"],
  3: ["08:00", "14:00", "20:00"],
};

export default function PatientMedicationsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", dosage: "", doses: "2", days: "7" });

  const { data: meds = [], isLoading } = useQuery({
    queryKey: ["medications"],
    queryFn: getMedications,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["medications"] });

  const add = useMutation({
    mutationFn: () =>
      createMedications([
        {
          name: form.name,
          dosage: form.dosage,
          times: DEFAULT_TIMES[Number(form.doses)] ?? DEFAULT_TIMES[2],
          days: Number(form.days) || 7,
        },
      ]),
    onSuccess: () => {
      invalidate();
      setForm({ name: "", dosage: "", doses: "2", days: "7" });
      setShowForm(false);
    },
  });

  const stop = useMutation({ mutationFn: stopMedication, onSuccess: invalidate });
  const dose = useMutation({
    mutationFn: (v: { scheduleId: string; name: string; time: string; taken: boolean }) =>
      logDose(v.scheduleId, v.name, v.time, v.taken),
    onSuccess: invalidate,
  });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const active = meds.filter((m) => m.active);
  const stopped = meds.filter((m) => !m.active);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-headline-md text-on-surface">أدويتي</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1 rounded-xl bg-primary-container px-4 py-2 text-label-md text-white"
        >
          <span className="material-symbols-outlined text-[18px]">{showForm ? "close" : "add"}</span>
          {showForm ? "إغلاق" : "إضافة دواء"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (form.name.trim()) add.mutate();
          }}
          className="grid grid-cols-1 gap-4 rounded-xl bg-white p-6 shadow-card sm:grid-cols-2"
        >
          <input placeholder="اسم الدواء *" value={form.name} onChange={(e) => set("name", e.target.value)} className={field} />
          <input placeholder="الجرعة (مثال: قرص)" value={form.dosage} onChange={(e) => set("dosage", e.target.value)} className={field} />
          <div>
            <label className="mb-1 block text-label-md text-on-surface-variant">مرات في اليوم</label>
            <select value={form.doses} onChange={(e) => set("doses", e.target.value)} className={field}>
              <option value="1">مرة</option>
              <option value="2">مرتين</option>
              <option value="3">3 مرات</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-label-md text-on-surface-variant">عدد الأيام</label>
            <input type="number" min={1} value={form.days} onChange={(e) => set("days", e.target.value)} className={field} />
          </div>
          {add.isError && <p className="text-caption text-error sm:col-span-2">تعذّرت الإضافة.</p>}
          <button type="submit" disabled={!form.name.trim() || add.isPending} className="rounded-xl bg-primary-container py-3 text-label-md text-white disabled:opacity-40 sm:col-span-2">
            {add.isPending ? "جارٍ الإضافة…" : "إضافة"}
          </button>
        </form>
      )}

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      {!isLoading && meds.length === 0 && (
        <div className="rounded-xl bg-white p-8 text-center shadow-card">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant">medication</span>
          <p className="mt-2 text-body-md text-on-surface-variant">
            لا توجد أدوية. أضِف دواءً أو أضِفه من تقريرك الطبي.
          </p>
        </div>
      )}

      {active.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-label-md text-on-surface-variant">الأدوية النشطة</h2>
          {active.map((m) => (
            <MedCard
              key={m._id}
              m={m}
              onStop={() => stop.mutate(m.scheduleId)}
              stopping={stop.isPending}
              onDose={(time, taken) => dose.mutate({ scheduleId: m.scheduleId, name: m.name, time, taken })}
            />
          ))}
        </section>
      )}

      {stopped.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-label-md text-on-surface-variant">أدوية متوقفة</h2>
          {stopped.map((m) => (
            <MedCard key={m._id} m={m} />
          ))}
        </section>
      )}
    </div>
  );
}

function MedCard({
  m,
  onStop,
  stopping,
  onDose,
}: {
  m: MedicationSchedule;
  onStop?: () => void;
  stopping?: boolean;
  onDose?: (time: string, taken: boolean) => void;
}) {
  const times = m.times ?? [];
  const takenSet = new Set(m.takenToday ?? []);
  const takenCount = times.filter((t) => takenSet.has(t)).length;

  return (
    <div className={`rounded-xl bg-white p-4 shadow-card ${m.active ? "" : "opacity-70"}`}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container-low text-primary">
            <span className="material-symbols-outlined">medication</span>
          </div>
          <div>
            <p className="text-label-md text-on-surface">
              {m.name} {m.dosage ? `· ${m.dosage}` : ""}
            </p>
            <p className="flex items-center gap-1 text-caption text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {times.join(" · ") || "—"} · {m.days} يوم
            </p>
          </div>
        </div>
        {m.active && onStop && (
          <button
            onClick={onStop}
            disabled={stopping}
            className="rounded-lg border border-outline-variant px-3 py-1.5 text-caption text-error transition-colors hover:bg-error-container disabled:opacity-40"
          >
            إيقاف
          </button>
        )}
      </div>

      {/* Today's doses — tap to mark taken */}
      {m.active && onDose && times.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-outline-variant/40 pt-3">
          <span className="text-caption text-on-surface-variant">
            جرعات اليوم <strong className="text-on-surface">{takenCount}/{times.length}</strong>
          </span>
          {times.map((t) => {
            const taken = takenSet.has(t);
            return (
              <button
                key={t}
                onClick={() => onDose(t, !taken)}
                className={`flex items-center gap-1 rounded-full px-3 py-1 text-caption transition-colors ${
                  taken
                    ? "bg-primary text-white"
                    : "border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">{taken ? "check_circle" : "radio_button_unchecked"}</span>
                {t}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
