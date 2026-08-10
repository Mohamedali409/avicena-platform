"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminAppointments,
  cancelAdminAppointment,
  completeAdminAppointment,
  type AdminAppointment,
} from "@/features/admin/api";

const statusOf = (a: AdminAppointment) =>
  a.cancelled
    ? { label: "ملغي", cls: "bg-rose-50 text-rose-700", dot: "bg-rose-500" }
    : a.isCompleted
      ? { label: "مكتمل", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" }
      : { label: "قادم", cls: "bg-sky-50 text-sky-700", dot: "bg-sky-500" };

export default function AdminAppointmentsPage() {
  const qc = useQueryClient();
  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ["admin-appointments"],
    queryFn: getAdminAppointments,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-appointments"] });
  const cancel = useMutation({ mutationFn: cancelAdminAppointment, onSuccess: invalidate });
  const complete = useMutation({ mutationFn: completeAdminAppointment, onSuccess: invalidate });
  const busy = cancel.isPending || complete.isPending;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">المواعيد</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">{appointments.length} موعد</p>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <ul className="space-y-3">
        {appointments.map((a) => {
          const st = statusOf(a);
          return (
            <li
              key={a._id}
              className="flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover md:flex-row md:items-center md:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>event</span>
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-on-surface">{a.userData?.name ?? "—"}</h3>
                  <p className="truncate text-caption text-on-surface-variant">
                    د. {a.docData?.doctorName ?? "—"} · {a.slotDate} — {a.slotTime}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-outline-variant/30 pt-3 md:border-t-0 md:pt-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${st.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
                {!a.cancelled && !a.isCompleted && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => complete.mutate(a)}
                      disabled={busy}
                      className="rounded-lg bg-primary px-3 py-1.5 text-caption font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-40"
                    >
                      إتمام
                    </button>
                    <button
                      onClick={() => cancel.mutate(a._id)}
                      disabled={busy}
                      className="rounded-lg border border-outline-variant px-3 py-1.5 text-caption text-error transition-colors hover:bg-error-container/30 disabled:opacity-40"
                    >
                      إلغاء
                    </button>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {!isLoading && appointments.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">event_busy</span>
          <p className="text-body-md text-on-surface-variant">لا توجد مواعيد.</p>
        </div>
      )}
    </div>
  );
}
