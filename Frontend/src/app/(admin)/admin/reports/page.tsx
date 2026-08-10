"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAdminReports, deleteAdminReport, type AdminReport } from "@/features/admin/api";

const dateLabel = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("ar-EG", { dateStyle: "medium" }) : "";

export default function AdminReportsPage() {
  const qc = useQueryClient();
  const [viewing, setViewing] = useState<AdminReport | null>(null);

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: getAdminReports,
  });
  const del = useMutation({
    mutationFn: deleteAdminReport,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reports"] }),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">التقارير</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">{reports.length} تقرير طبي</p>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <ul className="space-y-3">
        {reports.map((r) => (
          <li
            key={r._id}
            className="flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover md:flex-row md:items-center md:justify-between"
          >
            <button onClick={() => setViewing(r)} className="flex min-w-0 items-center gap-3 text-right">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>description</span>
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-on-surface">{r.userData?.name ?? "مريض"}</h3>
                <p className="truncate text-caption text-on-surface-variant">
                  د. {r.docData?.doctorName ?? "—"} · {r.diagnosis} · {dateLabel(r.createdAt)}
                </p>
              </div>
            </button>
            <div className="flex items-center gap-1 self-end md:self-auto">
              <button
                onClick={() => setViewing(r)}
                className="flex h-9 items-center gap-1 rounded-full px-3 text-caption font-medium text-primary transition-colors hover:bg-primary-container/20"
              >
                <span className="material-symbols-outlined text-[18px]">visibility</span>
                فتح
              </button>
              <button
                onClick={() => del.mutate(r._id)}
                disabled={del.isPending}
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-error-container hover:text-error disabled:opacity-40"
                aria-label="حذف"
              >
                <span className="material-symbols-outlined text-[20px]">delete</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      {!isLoading && reports.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">description</span>
          <p className="text-body-md text-on-surface-variant">لا توجد تقارير.</p>
        </div>
      )}

      {viewing && <ReportViewModal report={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function ReportViewModal({ report, onClose }: { report: AdminReport; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card-hover" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">التقرير الطبي</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-surface-container-low p-3">
            <p className="text-[11px] font-medium text-outline">المريض</p>
            <p className="font-semibold text-on-surface">{report.userData?.name ?? "—"}</p>
            {report.userData?.phone && <p className="text-caption text-on-surface-variant" dir="ltr">{report.userData.phone}</p>}
          </div>
          <div className="rounded-xl bg-surface-container-low p-3">
            <p className="text-[11px] font-medium text-outline">الطبيب</p>
            <p className="font-semibold text-on-surface">د. {report.docData?.doctorName ?? "—"}</p>
            {report.docData?.specialization && <p className="text-caption text-on-surface-variant">{report.docData.specialization}</p>}
          </div>
        </div>

        <p className="mb-4 text-caption text-on-surface-variant">التاريخ: {dateLabel(report.createdAt)}</p>

        <div className="space-y-3">
          <Section title="الشكوى" body={report.complaint} />
          <Section title="الفحص" body={report.examination} />
          <Section title="التشخيص" body={report.diagnosis} />
          {report.treatment && report.treatment.length > 0 && (
            <div>
              <p className="mb-1.5 text-label-md font-bold text-on-surface">العلاج</p>
              <ul className="space-y-1.5">
                {report.treatment.map((t, i) => (
                  <li key={i} className="rounded-lg border border-outline-variant/40 px-3 py-2 text-body-md">
                    <span className="font-medium text-on-surface">{t.name}</span>
                    {(t.dosage || t.duration) && (
                      <span className="text-caption text-on-surface-variant">
                        {" — "}{[t.dosage, t.duration].filter(Boolean).join(" · ")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <Section title="ملاحظات" body={report.notes} />
          {report.nextVisit && <Section title="الزيارة القادمة" body={dateLabel(report.nextVisit)} />}
        </div>
      </div>
    </div>
  );
}

function Section({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <div>
      <p className="mb-1 text-label-md font-bold text-on-surface">{title}</p>
      <p className="whitespace-pre-wrap rounded-lg bg-surface-container-low px-3 py-2 text-body-md text-on-surface">{body}</p>
    </div>
  );
}
