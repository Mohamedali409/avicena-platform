"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminLabsAll,
  addAdminLab,
  editAdminLab,
  toggleLabStatus,
  toggleLabVerify,
  type AdminLab,
} from "@/features/admin/api";

const field =
  "w-full rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-body-md outline-none focus:border-primary";

const empty = { name: "", email: "", password: "", phone: "", line1: "", city: "" };
type FormState = typeof empty;

const toForm = (l: AdminLab): FormState => ({
  name: l.name ?? "",
  email: l.email ?? "",
  password: "",
  phone: l.phone ?? "",
  line1: l.address?.line1 ?? "",
  city: l.address?.city ?? "",
});

export default function AdminLabsPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<null | { mode: "add" | "edit"; lab?: AdminLab }>(null);

  const { data: labs = [], isLoading } = useQuery({
    queryKey: ["admin-labs-all"],
    queryFn: getAdminLabsAll,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-labs-all"] });
  const toggleStatus = useMutation({ mutationFn: toggleLabStatus, onSuccess: invalidate });
  const toggleVerify = useMutation({ mutationFn: toggleLabVerify, onSuccess: invalidate });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-on-surface md:text-3xl">المعامل</h1>
          <p className="mt-1 text-body-md text-on-surface-variant">{labs.length} معمل مسجّل</p>
        </div>
        <button
          onClick={() => setModal({ mode: "add" })}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-label-md font-medium text-white shadow-sm transition-colors hover:bg-primary/90"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          إضافة معمل
        </button>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <ul className="space-y-3">
        {labs.map((l) => {
          const verified = !!l.isVerified;
          const inactive = l.isActive === false;
          return (
            <li
              key={l._id}
              className={`flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover md:flex-row md:items-center md:justify-between ${inactive ? "opacity-70" : ""}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-primary">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-base font-bold text-on-surface">{l.name}</h3>
                    {inactive && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">معطّل</span>
                    )}
                  </div>
                  <p className="truncate text-caption text-on-surface-variant">
                    {l.email}{l.address?.city ? ` · ${l.address.city}` : ""}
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
                    onClick={() => toggleVerify.mutate(l._id)}
                    disabled={toggleVerify.isPending}
                    className="rounded-lg border border-outline-variant px-3 py-1.5 text-caption transition-colors hover:bg-surface-container-low disabled:opacity-40"
                  >
                    {verified ? "إلغاء التوثيق" : "توثيق"}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setModal({ mode: "edit", lab: l })}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-primary-container/20 hover:text-primary"
                    aria-label="تعديل"
                  >
                    <span className="material-symbols-outlined text-[20px]">edit</span>
                  </button>
                  <button
                    onClick={() => toggleStatus.mutate(l._id)}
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

      {!isLoading && labs.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">biotech</span>
          <p className="text-body-md text-on-surface-variant">لا توجد معامل.</p>
        </div>
      )}

      {modal && (
        <LabFormModal
          mode={modal.mode}
          lab={modal.lab}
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

function LabFormModal({
  mode,
  lab,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit";
  lab?: AdminLab;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<FormState>(lab ? toForm(lab) : empty);
  const [image, setImage] = useState<File | null>(null);
  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("phone", form.phone);
      fd.append(
        "address",
        JSON.stringify({
          line1: form.line1,
          line2: lab?.address?.line2 ?? "",
          city: form.city,
        }),
      );
      if (image) fd.append("image", image);
      if (mode === "edit" && lab) return editAdminLab(lab._id, fd);
      fd.append("email", form.email);
      fd.append("password", form.password);
      return addAdminLab(fd);
    },
    onSuccess: onSaved,
  });

  const valid =
    mode === "edit"
      ? !!(form.name && form.phone && form.line1)
      : !!(form.name && form.email && form.password && form.phone && form.line1);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">
            {mode === "edit" ? "تعديل بيانات المعمل" : "إضافة معمل جديد"}
          </h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(); }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input placeholder="اسم المعمل *" value={form.name} onChange={(e) => set("name", e.target.value)} className={`${field} sm:col-span-2`} />
          {mode === "add" && (
            <>
              <input placeholder="الإيميل *" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={field} />
              <input placeholder="كلمة المرور *" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className={field} />
            </>
          )}
          <input placeholder="الهاتف *" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={field} />
          <input placeholder="المدينة" value={form.city} onChange={(e) => set("city", e.target.value)} className={field} />
          <input placeholder="العنوان *" value={form.line1} onChange={(e) => set("line1", e.target.value)} className={`${field} sm:col-span-2`} />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-caption text-on-surface-variant">
              {mode === "edit" ? "تغيير الشعار (اختياري)" : "شعار المعمل (اختياري)"}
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
