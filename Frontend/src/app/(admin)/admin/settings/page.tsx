"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/store/auth.store";
import { changePasswordRequest } from "@/features/auth/api";

const field =
  "w-full rounded-xl border border-outline-variant bg-white px-4 py-2.5 text-body-md outline-none focus:border-primary";

export default function AdminSettingsPage() {
  const session = useAuth((s) => s.session);
  const name = session?.user.name;
  const email = session?.user.email;

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const change = useMutation({
    mutationFn: () => changePasswordRequest(current, next),
    onSuccess: () => {
      setDone(true);
      setErr(null);
      setCurrent("");
      setNext("");
      setConfirm("");
    },
    onError: (e: unknown) => {
      setDone(false);
      const msg =
        (e as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "تعذّر تغيير كلمة المرور";
      setErr(msg);
    },
  });

  const mismatch = next.length > 0 && confirm.length > 0 && next !== confirm;
  const valid = current.length >= 8 && next.length >= 8 && next === confirm;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">الإعدادات</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">إدارة حسابك وكلمة المرور</p>
      </header>

      {/* Account info */}
      <section className="rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card">
        <h2 className="mb-4 text-lg font-bold text-on-surface">معلومات الحساب</h2>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-container/20 text-2xl font-bold text-primary">
            {(name ?? email ?? "A").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-base font-bold text-on-surface">{name ?? "المدير"}</p>
            <p className="text-caption text-on-surface-variant" dir="ltr">{email}</p>
            <span className="mt-1 inline-flex rounded-full bg-primary-container/20 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
              مدير النظام
            </span>
          </div>
        </div>
      </section>

      {/* Change password */}
      <section className="rounded-2xl border border-outline-variant/60 bg-white p-6 shadow-card">
        <h2 className="mb-4 text-lg font-bold text-on-surface">تغيير كلمة المرور</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); if (valid) change.mutate(); }}
          className="grid max-w-lg grid-cols-1 gap-4"
        >
          <input
            type="password"
            placeholder="كلمة المرور الحالية"
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            className={field}
          />
          <input
            type="password"
            placeholder="كلمة المرور الجديدة (8 أحرف على الأقل)"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={field}
          />
          <input
            type="password"
            placeholder="تأكيد كلمة المرور الجديدة"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={field}
          />
          {mismatch && <p className="text-caption text-error">كلمتا المرور غير متطابقتين.</p>}
          {err && <p className="text-caption text-error">{err}</p>}
          {done && <p className="text-caption text-emerald-600">تم تغيير كلمة المرور بنجاح ✓</p>}
          <div>
            <button
              type="submit"
              disabled={!valid || change.isPending}
              className="rounded-xl bg-primary px-6 py-2.5 text-label-md font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-40"
            >
              {change.isPending ? "جارٍ الحفظ…" : "حفظ كلمة المرور"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
