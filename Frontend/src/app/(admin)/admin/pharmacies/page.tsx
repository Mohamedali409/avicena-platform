"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listApplications,
  approveApplication,
  rejectApplication,
  type PharmacyApplication,
} from "@/features/pharmacy/api";
import {
  getAdminPharmacies,
  addAdminPharmacy,
  editAdminPharmacy,
  togglePharmacyStatus,
  togglePharmacyVerify,
  type AdminPharmacy,
} from "@/features/admin/api";

const field =
  "w-full rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-body-md outline-none focus:border-primary";

const STATUS: Record<PharmacyApplication["status"], { label: string; cls: string; dot: string }> = {
  pending: { label: "قيد المراجعة", cls: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
  approved: { label: "مقبول", cls: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  rejected: { label: "مرفوض", cls: "bg-rose-50 text-rose-700", dot: "bg-rose-500" },
};

export default function AdminPharmaciesPage() {
  const [tab, setTab] = useState<"applications" | "accounts">("applications");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">الصيدليات</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">طلبات التسجيل وإدارة حسابات الصيدليات</p>
      </header>

      <div className="flex gap-2 border-b border-outline-variant/60">
        {(
          [
            ["applications", "طلبات التسجيل"],
            ["accounts", "حسابات الصيدليات"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2.5 text-label-md font-medium transition-colors ${
              tab === key
                ? "border-primary text-primary"
                : "border-transparent text-on-surface-variant hover:text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "applications" ? <ApplicationsSection /> : <AccountsSection />}
    </div>
  );
}

// ── Applications (approve / reject) ────────────────────
function ApplicationsSection() {
  const qc = useQueryClient();
  const { data: apps = [], isLoading } = useQuery({
    queryKey: ["pharmacy-applications"],
    queryFn: listApplications,
  });

  const [rejecting, setRejecting] = useState<PharmacyApplication | null>(null);
  const [reason, setReason] = useState("");
  const invalidate = () => qc.invalidateQueries({ queryKey: ["pharmacy-applications"] });

  const approveMut = useMutation({
    mutationFn: (id: string) => approveApplication(id),
    onSuccess: invalidate,
  });
  const rejectMut = useMutation({
    mutationFn: ({ id, r }: { id: string; r: string }) => rejectApplication(id, r),
    onSuccess: () => {
      setRejecting(null);
      setReason("");
      invalidate();
    },
  });

  return (
    <div className="space-y-3">
      {isLoading ? (
        <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>
      ) : apps.length === 0 ? (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">inbox</span>
          <p className="text-body-md text-on-surface-variant">لا توجد طلبات.</p>
        </div>
      ) : (
        apps.map((a) => (
          <div key={a._id} className="rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-label-lg font-bold text-on-surface">{a.pharmacyName}</h2>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS[a.status].cls}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${STATUS[a.status].dot}`} />
                    {STATUS[a.status].label}
                  </span>
                </div>
                <p className="mt-1 text-caption text-on-surface-variant">
                  {a.ownerName} · {a.email} · {a.phone}
                </p>
                <p className="text-caption text-on-surface-variant">
                  ترخيص: {a.licenseNumber}
                  {a.address?.city ? ` · ${a.address.city}` : ""}
                </p>
                {a.status === "rejected" && a.rejectReason && (
                  <p className="mt-1 text-caption text-error">سبب الرفض: {a.rejectReason}</p>
                )}
              </div>

              {a.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    onClick={() => approveMut.mutate(a._id)}
                    disabled={approveMut.isPending}
                    className="rounded-lg bg-primary px-4 py-2 text-label-md font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
                  >
                    موافقة
                  </button>
                  <button
                    onClick={() => setRejecting(a)}
                    className="rounded-lg border border-error px-4 py-2 text-label-md text-error transition-colors hover:bg-error-container/30"
                  >
                    رفض
                  </button>
                </div>
              )}
            </div>
          </div>
        ))
      )}

      {rejecting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={() => setRejecting(null)}>
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-card-hover" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-3 text-headline-sm text-on-surface">رفض طلب {rejecting.pharmacyName}</h2>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="سبب الرفض"
              className="h-24 w-full rounded-lg border border-outline-variant p-3 outline-none focus:border-primary"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={() => setRejecting(null)} className="rounded-lg px-4 py-2 text-label-md text-on-surface-variant hover:bg-surface-container-low">
                إلغاء
              </button>
              <button
                onClick={() => rejectMut.mutate({ id: rejecting._id, r: reason })}
                disabled={rejectMut.isPending}
                className="rounded-lg bg-error px-4 py-2 text-label-md text-white disabled:opacity-50"
              >
                تأكيد الرفض
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Accounts (add / edit / deactivate / verify) ────────
function AccountsSection() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<null | { mode: "add" | "edit"; pharmacy?: AdminPharmacy }>(null);

  const { data: pharmacies = [], isLoading } = useQuery({
    queryKey: ["admin-pharmacies"],
    queryFn: getAdminPharmacies,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-pharmacies"] });
  const toggleStatus = useMutation({ mutationFn: togglePharmacyStatus, onSuccess: invalidate });
  const toggleVerify = useMutation({ mutationFn: togglePharmacyVerify, onSuccess: invalidate });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setModal({ mode: "add" })}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-label-md font-medium text-white shadow-sm transition-colors hover:bg-primary/90"
        >
          <span className="material-symbols-outlined text-[20px]">add_business</span>
          إضافة صيدلية
        </button>
      </div>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <ul className="space-y-3">
        {pharmacies.map((p) => {
          const verified = !!p.isVerified;
          const inactive = p.isActive === false;
          return (
            <li
              key={p._id}
              className={`flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover md:flex-row md:items-center md:justify-between ${inactive ? "opacity-70" : ""}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>local_pharmacy</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-base font-bold text-on-surface">{p.pharmacyName}</h3>
                    {inactive && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">معطّل</span>
                    )}
                  </div>
                  <p className="truncate text-caption text-on-surface-variant">
                    {p.ownerName ? `${p.ownerName} · ` : ""}{p.email}{p.address?.city ? ` · ${p.address.city}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant/30 pt-3 md:border-t-0 md:pt-0">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${verified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${verified ? "bg-emerald-500" : "bg-amber-500"}`} />
                    {verified ? "موثّق" : "غير موثّق"}
                  </span>
                  <button
                    onClick={() => toggleVerify.mutate(p._id)}
                    disabled={toggleVerify.isPending}
                    className="rounded-lg border border-outline-variant px-3 py-1.5 text-caption transition-colors hover:bg-surface-container-low disabled:opacity-40"
                  >
                    {verified ? "إلغاء التوثيق" : "توثيق"}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setModal({ mode: "edit", pharmacy: p })}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-primary-container/20 hover:text-primary"
                    aria-label="تعديل"
                  >
                    <span className="material-symbols-outlined text-[20px]">edit</span>
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate(p._id)}
                    disabled={toggleStatus.isPending}
                    className={`flex h-9 items-center gap-1 rounded-full px-3 text-caption font-medium transition-colors disabled:opacity-40 ${inactive ? "text-emerald-700 hover:bg-emerald-50" : "text-error hover:bg-error-container"}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{inactive ? "restore_from_trash" : "block"}</span>
                    {inactive ? "تفعيل" : "تعطيل"}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {!isLoading && pharmacies.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">local_pharmacy</span>
          <p className="text-body-md text-on-surface-variant">لا توجد صيدليات مسجّلة.</p>
        </div>
      )}

      {modal && (
        <PharmacyFormModal
          mode={modal.mode}
          pharmacy={modal.pharmacy}
          onClose={() => setModal(null)}
          onSaved={() => {
            invalidate();
            setModal(null);
          }}
        />
      )}
    </div>
  );
}

const emptyPh = {
  pharmacyName: "",
  ownerName: "",
  email: "",
  password: "",
  phone: "",
  licenseNumber: "",
  line1: "",
  city: "",
  description: "",
};
type PhForm = typeof emptyPh;

const toPhForm = (p: AdminPharmacy): PhForm => ({
  pharmacyName: p.pharmacyName ?? "",
  ownerName: p.ownerName ?? "",
  email: p.email ?? "",
  password: "",
  phone: p.phone ?? "",
  licenseNumber: p.licenseNumber ?? "",
  line1: p.address?.line1 ?? "",
  city: p.address?.city ?? "",
  description: p.description ?? "",
});

function PharmacyFormModal({
  mode,
  pharmacy,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit";
  pharmacy?: AdminPharmacy;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<PhForm>(pharmacy ? toPhForm(pharmacy) : emptyPh);
  const [image, setImage] = useState<File | null>(null);
  const set = (k: keyof PhForm, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append("pharmacyName", form.pharmacyName);
      fd.append("ownerName", form.ownerName);
      fd.append("phone", form.phone);
      fd.append("licenseNumber", form.licenseNumber);
      fd.append("description", form.description);
      fd.append(
        "address",
        JSON.stringify({
          line1: form.line1,
          line2: pharmacy?.address?.line2 ?? "",
          city: form.city,
        }),
      );
      if (image) fd.append("image", image);
      if (mode === "edit" && pharmacy) return editAdminPharmacy(pharmacy._id, fd);
      fd.append("email", form.email);
      fd.append("password", form.password);
      return addAdminPharmacy(fd);
    },
    onSuccess: onSaved,
  });

  const valid =
    mode === "edit"
      ? !!(form.pharmacyName && form.ownerName && form.phone && form.licenseNumber && form.line1 && form.city)
      : !!(
          form.pharmacyName &&
          form.ownerName &&
          form.email &&
          form.password &&
          form.phone &&
          form.licenseNumber &&
          form.line1 &&
          form.city
        );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">
            {mode === "edit" ? "تعديل بيانات الصيدلية" : "إضافة صيدلية جديدة"}
          </h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(); }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input placeholder="اسم الصيدلية *" value={form.pharmacyName} onChange={(e) => set("pharmacyName", e.target.value)} className={field} />
          <input placeholder="اسم المالك *" value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} className={field} />
          {mode === "add" && (
            <>
              <input placeholder="الإيميل *" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={field} />
              <input placeholder="كلمة المرور *" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className={field} />
            </>
          )}
          <input placeholder="الهاتف *" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={field} />
          <input placeholder="رقم الترخيص *" value={form.licenseNumber} onChange={(e) => set("licenseNumber", e.target.value)} className={field} />
          <input placeholder="المدينة *" value={form.city} onChange={(e) => set("city", e.target.value)} className={field} />
          <input placeholder="العنوان *" value={form.line1} onChange={(e) => set("line1", e.target.value)} className={field} />
          <textarea placeholder="وصف (اختياري)" value={form.description} onChange={(e) => set("description", e.target.value)} className={`${field} sm:col-span-2`} rows={2} />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-caption text-on-surface-variant">
              {mode === "edit" ? "تغيير الشعار (اختياري)" : "شعار الصيدلية (اختياري)"}
            </label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} className="text-caption text-on-surface-variant" />
          </div>
          {save.isError && <p className="text-caption text-error sm:col-span-2">تعذّر الحفظ، تأكّد من البيانات.</p>}
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-label-md text-on-surface-variant hover:bg-surface-container-low">إلغاء</button>
            <button type="submit" disabled={!valid || save.isPending} className="rounded-xl bg-primary px-6 py-2.5 text-label-md font-medium text-white disabled:opacity-40">
              {save.isPending ? "جارٍ الحفظ…" : mode === "edit" ? "حفظ التعديلات" : "إضافة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
