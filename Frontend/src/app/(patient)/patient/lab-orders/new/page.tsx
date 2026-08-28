"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getReport } from "@/features/patient/api";
import { getLabs, type Lab } from "@/features/labs/api";
import { createLabOrder } from "@/features/labs/orders.api";

function NewLabOrderInner() {
  const params = useSearchParams();
  const router = useRouter();
  const reportId = params.get("report") ?? "";
  const [method, setMethod] = useState<"visit" | "home">("visit");
  const [error, setError] = useState("");

  const { data: report, isLoading: loadingReport } = useQuery({
    queryKey: ["report", reportId],
    queryFn: () => getReport(reportId),
    enabled: !!reportId,
  });
  const { data: labs = [], isLoading: loadingLabs } = useQuery({
    queryKey: ["labs"],
    queryFn: getLabs,
  });

  const requested = useMemo(
    () => (report?.labTests ?? []).map((t) => t.name),
    [report],
  );

  // Labs that carry ALL the requested tests, with the total price for them.
  const compatible = useMemo(() => {
    if (!requested.length) return [];
    return labs
      .map((lab) => {
        const names = new Set((lab.tests ?? []).map((t) => t.name));
        const has = requested.every((n) => names.has(n));
        const priceMap = new Map((lab.tests ?? []).map((t) => [t.name, t.price]));
        const total = requested.reduce((s, n) => s + (priceMap.get(n) ?? 0), 0);
        return { lab, has, total };
      })
      .filter((x) => x.has)
      .sort((a, b) => a.total - b.total);
  }, [labs, requested]);

  const order = useMutation({
    mutationFn: (labId: string) =>
      createLabOrder({ labId, tests: requested, fulfillment: { method } }),
    onSuccess: () => router.replace("/patient/lab-orders"),
    onError: (e: unknown) => {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? "تعذّر إنشاء الطلب");
    },
  });

  if (loadingReport) return <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>;
  if (!reportId || !report) {
    return (
      <div className="py-16 text-center">
        <p className="text-body-md text-on-surface-variant">لم يتم العثور على التقرير.</p>
        <Link href="/patient/reports" className="mt-3 inline-block text-primary hover:underline">العودة لتقاريري</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link href="/patient/reports" className="inline-flex items-center gap-1 text-caption text-primary hover:underline">
        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        تقاريري
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-on-surface">اطلب التحاليل من معمل</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">
          حسب طلب {report.docData?.doctorName ?? "الطبيب"} — {report.diagnosis}
        </p>
      </div>

      {/* Requested tests */}
      <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
        <p className="mb-3 text-label-lg font-bold text-on-surface">التحاليل المطلوبة</p>
        {requested.length === 0 ? (
          <p className="text-caption text-on-surface-variant">لا توجد تحاليل مطلوبة في هذا التقرير.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {requested.map((n, i) => (
              <span key={i} className="rounded-full bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface">{n}</span>
            ))}
          </div>
        )}
      </div>

      {requested.length > 0 && (
        <>
          {/* Method */}
          <div className="rounded-xl border border-outline-variant/40 bg-white p-5 shadow-card">
            <p className="mb-3 text-label-lg font-bold text-on-surface">طريقة الإجراء</p>
            <div className="flex gap-2">
              {(["visit", "home"] as const).map((m) => (
                <button key={m} onClick={() => setMethod(m)}
                  className={`flex-1 rounded-lg py-2.5 text-label-md transition-colors ${method === m ? "bg-primary-container text-white" : "border border-outline-variant text-on-surface-variant"}`}>
                  {m === "visit" ? "زيارة المعمل" : "سحب منزلي"}
                </button>
              ))}
            </div>
          </div>

          {/* Compatible labs */}
          <div>
            <p className="mb-3 text-label-lg font-bold text-on-surface">
              المعامل المتاحة {loadingLabs ? "" : `(${compatible.length})`}
            </p>
            {error && <p className="mb-3 rounded-lg bg-error-container p-2.5 text-caption text-on-error-container">{error}</p>}
            {loadingLabs ? (
              <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>
            ) : compatible.length === 0 ? (
              <div className="rounded-xl bg-white p-8 text-center shadow-card">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant">science_off</span>
                <p className="mt-2 text-body-md text-on-surface-variant">لا يوجد معمل يوفّر كل التحاليل المطلوبة معًا حاليًا.</p>
                <Link href="/labs" className="mt-3 inline-block text-primary hover:underline">تصفّح كل المعامل</Link>
              </div>
            ) : (
              <ul className="space-y-3">
                {compatible.map(({ lab, total }) => (
                  <li key={lab._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline-variant/40 bg-white p-4 shadow-card">
                    <div className="min-w-0">
                      <Link href={`/labs/${lab._id}`} className="font-bold text-on-surface hover:text-primary">{lab.name}</Link>
                      <p className="mt-0.5 flex items-center gap-1 text-caption text-on-surface-variant">
                        <span className="material-symbols-outlined text-[15px]">location_on</span>
                        {lab.address?.city || "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-label-lg font-extrabold text-primary">{total} <span className="text-caption font-normal">ج.م</span></span>
                      <button
                        onClick={() => order.mutate(lab._id)}
                        disabled={order.isPending}
                        className="rounded-lg bg-primary-container px-4 py-2 text-label-md text-white transition-all hover:opacity-90 disabled:opacity-50"
                      >
                        {order.isPending ? "جارٍ الطلب…" : "اطلب من هنا"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function NewLabOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <NewLabOrderInner />
    </Suspense>
  );
}
