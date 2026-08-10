"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getAdminDoctors,
  addAdminDoctor,
  editAdminDoctor,
  toggleDoctorAvailability,
  toggleDoctorStatus,
  type AdminDoctor,
} from "@/features/admin/api";
import { mediaUrl } from "@/lib/media";

const field =
  "w-full rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-body-md outline-none focus:border-primary";

const empty = {
  doctorName: "",
  email: "",
  password: "",
  specialization: "",
  degree: "",
  expertise: "",
  about: "",
  phone: "",
  city: "",
  fees: "",
  consultation_fees: "",
};
type FormState = typeof empty;

const toForm = (d: AdminDoctor): FormState => ({
  doctorName: d.doctorName ?? "",
  email: d.email ?? "",
  password: "",
  specialization: d.specialization ?? "",
  degree: d.degree ?? "",
  expertise: d.expertise ?? "",
  about: d.about ?? "",
  phone: d.phone ?? "",
  city: d.address?.city ?? "",
  fees: d.fees != null ? String(d.fees) : "",
  consultation_fees: d.consultation_fees != null ? String(d.consultation_fees) : "",
});

function DocAvatar({ image, name }: { image?: string; name: string }) {
  const url = mediaUrl(image);
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />;
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-container/20 text-primary">
      <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
    </div>
  );
}

export default function AdminDoctorsPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState<null | { mode: "add" | "edit"; doctor?: AdminDoctor }>(null);
  const [viewing, setViewing] = useState<AdminDoctor | null>(null);

  const { data: doctors = [], isLoading } = useQuery({
    queryKey: ["admin-doctors"],
    queryFn: getAdminDoctors,
  });

  const invalidate = () => qc.invalidateQueries({ queryKey: ["admin-doctors"] });
  const toggleAvail = useMutation({ mutationFn: toggleDoctorAvailability, onSuccess: invalidate });
  const toggleStatus = useMutation({ mutationFn: toggleDoctorStatus, onSuccess: invalidate });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-on-surface md:text-3xl">الأطباء</h1>
          <p className="mt-1 text-body-md text-on-surface-variant">{doctors.length} طبيب مسجّل</p>
        </div>
        <button
          onClick={() => setModal({ mode: "add" })}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-label-md font-medium text-white shadow-sm transition-colors hover:bg-primary/90"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          إضافة طبيب
        </button>
      </header>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {doctors.map((d) => {
          const off = d.available === false;
          const inactive = d.isActive === false;
          return (
            <div
              key={d._id}
              className={`flex flex-col rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover ${inactive ? "opacity-70" : ""}`}
            >
              <div className="flex items-start gap-3">
                <DocAvatar image={d.image} name={d.doctorName} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-base font-bold text-on-surface">د. {d.doctorName}</h3>
                    {inactive && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">معطّل</span>
                    )}
                  </div>
                  <p className="truncate text-caption text-on-surface-variant">{d.specialization ?? "—"}</p>
                  {d.fees != null && (
                    <span className="mt-1.5 inline-flex rounded-full bg-primary-container/15 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                      {d.fees} ج.م / جلسة
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-outline-variant/30 pt-3">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${off ? "bg-gray-100 text-gray-600" : "bg-emerald-50 text-emerald-700"}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${off ? "bg-gray-400" : "bg-emerald-500"}`} />
                  {off ? "غير متاح" : "متاح للحجز"}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!off}
                  disabled={toggleAvail.isPending}
                  onClick={() => toggleAvail.mutate(d._id)}
                  title={off ? "تفعيل الإتاحة" : "إيقاف الإتاحة"}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40 ${off ? "bg-outline-variant/60" : "bg-primary"}`}
                >
                  <span className={`absolute top-[2px] h-5 w-5 rounded-full bg-white shadow transition-all ${off ? "right-[2px]" : "right-[22px]"}`} />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-1">
                <button
                  onClick={() => setViewing(d)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-primary-container/20 hover:text-primary"
                  aria-label="عرض"
                >
                  <span className="material-symbols-outlined text-[20px]">visibility</span>
                </button>
                <button
                  onClick={() => setModal({ mode: "edit", doctor: d })}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-primary-container/20 hover:text-primary"
                  aria-label="تعديل"
                >
                  <span className="material-symbols-outlined text-[20px]">edit</span>
                </button>
                <span className="flex-1" />
                <button
                  onClick={() => toggleStatus.mutate(d._id)}
                  disabled={toggleStatus.isPending}
                  className={`flex h-9 items-center gap-1 rounded-full px-3 text-caption font-medium transition-colors disabled:opacity-40 ${inactive ? "text-emerald-700 hover:bg-emerald-50" : "text-error hover:bg-error-container"}`}
                >
                  <span className="material-symbols-outlined text-[18px]">{inactive ? "restore_from_trash" : "block"}</span>
                  {inactive ? "تفعيل" : "تعطيل"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!isLoading && doctors.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">stethoscope</span>
          <p className="text-body-md text-on-surface-variant">لا يوجد أطباء.</p>
        </div>
      )}

      {viewing && <DoctorViewModal doctor={viewing} onClose={() => setViewing(null)} />}

      {modal && (
        <DoctorFormModal
          mode={modal.mode}
          doctor={modal.doctor}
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

function Row({ label, value }: { label: string; value?: string | number }) {
  if (value == null || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-outline-variant/30 py-2 text-body-md last:border-0">
      <span className="text-on-surface-variant">{label}</span>
      <span className="text-left font-medium text-on-surface">{value}</span>
    </div>
  );
}

function DoctorViewModal({ doctor, onClose }: { doctor: AdminDoctor; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-card-hover" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">بيانات الطبيب</h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="mb-4 flex items-center gap-3">
          <DocAvatar image={doctor.image} name={doctor.doctorName} />
          <div>
            <p className="text-base font-bold text-on-surface">د. {doctor.doctorName}</p>
            <p className="text-caption text-on-surface-variant">{doctor.specialization}</p>
          </div>
        </div>
        <div>
          <Row label="الدرجة العلمية" value={doctor.degree} />
          <Row label="سنوات الخبرة" value={doctor.expertise} />
          <Row label="الهاتف" value={doctor.phone} />
          <Row label="المدينة" value={doctor.address?.city} />
          <Row label="رسوم الكشف" value={doctor.fees != null ? `${doctor.fees} ج.م` : undefined} />
          <Row label="رسوم الاستشارة" value={doctor.consultation_fees != null ? `${doctor.consultation_fees} ج.م` : undefined} />
          <Row label="البريد" value={doctor.email} />
          {doctor.about && (
            <div className="pt-3">
              <p className="mb-1 text-caption text-on-surface-variant">نبذة</p>
              <p className="text-body-md text-on-surface">{doctor.about}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DoctorFormModal({
  mode,
  doctor,
  onClose,
  onSaved,
}: {
  mode: "add" | "edit";
  doctor?: AdminDoctor;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<FormState>(doctor ? toForm(doctor) : empty);
  const [image, setImage] = useState<File | null>(null);
  const set = (k: keyof FormState, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = useMutation({
    mutationFn: () => {
      const fd = new FormData();
      if (mode === "edit" && doctor) {
        fd.append("docId", doctor._id);
        fd.append("doctorName", form.doctorName);
        fd.append("specialization", form.specialization);
        fd.append("degree", form.degree);
        fd.append("expertise", form.expertise);
        fd.append("about", form.about);
        fd.append("phone", form.phone);
        fd.append("fees", form.fees);
        fd.append("consultation_fees", form.consultation_fees);
        fd.append(
          "address",
          JSON.stringify({
            line1: doctor.address?.line1 ?? "",
            line2: doctor.address?.line2 ?? "",
            city: form.city,
          }),
        );
        if (image) fd.append("image", image);
        return editAdminDoctor(fd);
      }
      fd.append("doctorName", form.doctorName);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("specialization", form.specialization);
      fd.append("degree", form.degree);
      fd.append("expertise", form.expertise);
      fd.append("about", form.about);
      fd.append("phone", form.phone);
      fd.append("fees", form.fees);
      fd.append("consultation_fees", form.consultation_fees);
      fd.append("address", JSON.stringify({ line1: "", line2: "", city: form.city }));
      fd.append("start_booked", JSON.stringify({ from: 9, to: 17, booking_period: 30 }));
      if (image) fd.append("image", image);
      return addAdminDoctor(fd);
    },
    onSuccess: onSaved,
  });

  const valid =
    mode === "edit"
      ? !!(form.doctorName && form.specialization && form.fees)
      : !!(
          form.doctorName &&
          form.email &&
          form.password &&
          form.specialization &&
          form.fees &&
          form.degree &&
          form.expertise &&
          form.about &&
          form.phone &&
          form.consultation_fees &&
          image
        );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card-hover"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">
            {mode === "edit" ? "تعديل بيانات الطبيب" : "إضافة طبيب جديد"}
          </h2>
          <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); if (valid) save.mutate(); }} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input placeholder="اسم الطبيب *" value={form.doctorName} onChange={(e) => set("doctorName", e.target.value)} className={field} />
          <input placeholder="التخصص *" value={form.specialization} onChange={(e) => set("specialization", e.target.value)} className={field} />
          {mode === "add" && (
            <>
              <input placeholder="الإيميل *" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={field} />
              <input placeholder="كلمة المرور *" type="password" value={form.password} onChange={(e) => set("password", e.target.value)} className={field} />
            </>
          )}
          <input placeholder="الدرجة العلمية *" value={form.degree} onChange={(e) => set("degree", e.target.value)} className={field} />
          <input placeholder="سنوات الخبرة *" value={form.expertise} onChange={(e) => set("expertise", e.target.value)} className={field} />
          <input placeholder="الهاتف *" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={field} />
          <input placeholder="المدينة" value={form.city} onChange={(e) => set("city", e.target.value)} className={field} />
          <input placeholder="رسوم الكشف *" type="number" value={form.fees} onChange={(e) => set("fees", e.target.value)} className={field} />
          <input placeholder="رسوم الاستشارة *" type="number" value={form.consultation_fees} onChange={(e) => set("consultation_fees", e.target.value)} className={field} />
          <textarea placeholder="نبذة *" value={form.about} onChange={(e) => set("about", e.target.value)} className={`${field} sm:col-span-2`} rows={2} />
          <div className="sm:col-span-2">
            <label className="mb-1 block text-caption text-on-surface-variant">
              {mode === "edit" ? "تغيير الصورة (اختياري)" : "صورة الطبيب *"}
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
