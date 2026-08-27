"use client";

import { useEffect, useState } from "react";
import { submitApplication } from "@/features/pharmacy/api";
import { GOVERNORATES } from "@/features/home/taxonomy";

export type JoinType = "doctor" | "lab" | "pharmacy";

const LABELS: Record<JoinType, { title: string; name: string; license: string; icon: string }> = {
  doctor: { title: "انضم كطبيب", name: "اسم الطبيب", license: "رقم النقابة / الترخيص", icon: "fa-user-doctor" },
  lab: { title: "انضم كمعمل", name: "اسم المعمل", license: "رقم ترخيص المعمل", icon: "fa-flask-vial" },
  pharmacy: { title: "انضم كصيدلية", name: "اسم الصيدلية", license: "رقم ترخيص الصيدلية", icon: "fa-prescription-bottle-medical" },
};

const STEPS = ["البيانات", "العنوان والترخيص", "التفاصيل"] as const;
const field = "w-full rounded-lg border border-outline-variant bg-white px-3 py-2.5 text-body-md outline-none focus:border-primary";
const primaryBtn = "w-full rounded-xl bg-primary-container py-3 text-label-md text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-40";

function Stepper({ current }: { current: number }) {
  return (
    <ol className="mb-6 flex items-center gap-1">
      {STEPS.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-caption font-bold ${done || active ? "bg-primary-container text-white" : "bg-surface-container-high text-on-surface-variant"}`}>
                {done ? <span className="material-symbols-outlined text-[16px]">check</span> : i + 1}
              </span>
              <span className={`truncate text-caption font-medium ${active ? "text-primary" : "text-on-surface-variant"}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <span className={`h-px flex-1 ${done ? "bg-primary-container" : "bg-outline-variant"}`} />}
          </li>
        );
      })}
    </ol>
  );
}

export function JoinModal({ type, onClose }: { type: JoinType | null; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({ name: "", ownerName: "", email: "", phone: "", governorate: "", line1: "", licenseNumber: "", description: "" });
  const [docFile, setDocFile] = useState<File | null>(null);

  useEffect(() => {
    if (!type) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [type, onClose]);

  // reset when reopened for a (possibly different) type
  useEffect(() => { if (type) { setStep(0); setDone(false); setError(""); } }, [type]);

  if (!type) return null;
  const L = LABELS[type];
  const set = (k: keyof typeof f, v: string) => setF((s) => ({ ...s, [k]: v }));

  const step0Valid = f.name.trim() && f.ownerName.trim() && f.email.trim() && f.phone.trim();
  const step1Valid = f.governorate && f.line1.trim() && f.licenseNumber.trim();

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("type", type);
      fd.append("pharmacyName", f.name);
      fd.append("ownerName", f.ownerName);
      fd.append("email", f.email);
      fd.append("phone", f.phone);
      fd.append("licenseNumber", f.licenseNumber);
      fd.append("description", f.description);
      fd.append("address", JSON.stringify({ line1: f.line1, city: f.governorate }));
      if (docFile) fd.append("documents", docFile);
      await submitApplication(fd);
      setDone(true);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg ?? "تعذّر إرسال الطلب — تأكد من البيانات (قد يكون البريد أو رقم الترخيص مستخدمًا).");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border-t-4 border-primary bg-white p-6 shadow-card" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="إغلاق" className="absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-on-surface-variant shadow-md hover:text-error">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        <h2 className="mb-5 flex items-center gap-2 text-headline-md text-on-surface">
          <i className={`fa-solid ${L.icon} text-primary`}></i>
          {L.title}
        </h2>

        {done ? (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <span className="material-symbols-outlined text-[36px] text-emerald-600" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            </div>
            <h3 className="text-headline-md text-on-surface">تم استلام طلبك</h3>
            <p className="mt-2 text-body-md text-on-surface-variant">سيراجع فريقنا طلبك، وعند الموافقة ستصلك بيانات الدخول على بريدك.</p>
            <button onClick={onClose} className="mt-5 rounded-xl border border-primary px-6 py-2.5 text-label-md text-primary hover:bg-primary hover:text-white">تم</button>
          </div>
        ) : (
          <>
            <Stepper current={step} />

            {step === 0 && (
              <div className="space-y-3">
                <input className={field} placeholder={`${L.name} *`} value={f.name} onChange={(e) => set("name", e.target.value)} />
                <input className={field} placeholder="اسم المسؤول / المالك *" value={f.ownerName} onChange={(e) => set("ownerName", e.target.value)} />
                <input className={field} type="email" dir="ltr" placeholder="البريد الإلكتروني *" value={f.email} onChange={(e) => set("email", e.target.value)} />
                <input className={field} dir="ltr" placeholder="رقم الهاتف *" value={f.phone} onChange={(e) => set("phone", e.target.value)} />
                <button onClick={() => setStep(1)} disabled={!step0Valid} className={primaryBtn}>متابعة</button>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <select className={field} value={f.governorate} onChange={(e) => set("governorate", e.target.value)}>
                  <option value="">اختر المحافظة *</option>
                  {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <input className={field} placeholder="العنوان بالتفصيل *" value={f.line1} onChange={(e) => set("line1", e.target.value)} />
                <input className={field} placeholder={`${L.license} *`} value={f.licenseNumber} onChange={(e) => set("licenseNumber", e.target.value)} />
                <button onClick={() => setStep(2)} disabled={!step1Valid} className={primaryBtn}>متابعة</button>
                <button onClick={() => setStep(0)} className="flex w-full items-center justify-center gap-1 py-1 text-caption text-on-surface-variant hover:text-primary">
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span> رجوع
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <textarea className={field} rows={3} placeholder="نبذة (اختياري)" value={f.description} onChange={(e) => set("description", e.target.value)} />
                <label className="block">
                  <span className="mb-1 block text-caption text-on-surface-variant">مستند الترخيص (اختياري)</span>
                  <input type="file" accept="image/*,.pdf" onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-body-md file:mr-3 file:rounded-lg file:border-0 file:bg-primary-container file:px-4 file:py-2 file:text-white" />
                </label>
                {error && <p className="rounded-lg bg-error-container p-2 text-caption text-on-error-container">{error}</p>}
                <button onClick={submit} disabled={busy} className={primaryBtn}>{busy ? "جارٍ الإرسال…" : "إرسال الطلب"}</button>
                <button onClick={() => setStep(1)} className="flex w-full items-center justify-center gap-1 py-1 text-caption text-on-surface-variant hover:text-primary">
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span> رجوع
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
