"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAdminUsers, toggleUserStatus } from "@/features/admin/api";
import type { AdminUser } from "@/features/admin/api";
import { mediaUrl } from "@/lib/media";

const dateLabel = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("ar-EG", { dateStyle: "medium" }) : "";

function UserAvatar({ image, label }: { image?: string; label: string }) {
  const url = mediaUrl(image);
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={label} className="h-12 w-12 shrink-0 rounded-full object-cover" />;
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container/20 text-lg font-bold text-primary">
      {label.charAt(0).toUpperCase()}
    </div>
  );
}

type Filter = "all" | "active" | "banned" | "verified";

export default function AdminUsersPage() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: getAdminUsers,
  });

  const toggle = useMutation({
    mutationFn: toggleUserStatus,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const counts = useMemo(
    () => ({
      all: users.length,
      active: users.filter((u) => u.isActive !== false).length,
      banned: users.filter((u) => u.isActive === false).length,
      verified: users.filter((u) => u.isVerified).length,
    }),
    [users],
  );

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === "active" && u.isActive === false) return false;
      if (filter === "banned" && u.isActive !== false) return false;
      if (filter === "verified" && !u.isVerified) return false;
      if (!term) return true;
      return (
        u.name?.toLowerCase().includes(term) ||
        u.email?.toLowerCase().includes(term) ||
        u.phone?.includes(term)
      );
    });
  }, [users, q, filter]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-on-surface md:text-3xl">المستخدمون</h1>
        <p className="mt-1 text-body-md text-on-surface-variant">إدارة حسابات المرضى</p>
      </header>

      {/* Filter stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <FilterCard label="إجمالي المستخدمين" value={counts.all} color="text-primary" active={filter === "all"} onClick={() => setFilter("all")} />
        <FilterCard label="نشط" value={counts.active} color="text-emerald-600" active={filter === "active"} onClick={() => setFilter("active")} />
        <FilterCard label="محظور" value={counts.banned} color="text-rose-600" active={filter === "banned"} onClick={() => setFilter("banned")} />
        <FilterCard label="موثّق" value={counts.verified} color="text-sky-600" active={filter === "verified"} onClick={() => setFilter("verified")} />
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 rounded-xl border border-outline-variant/60 bg-white px-4 py-2.5">
        <span className="material-symbols-outlined text-on-surface-variant">search</span>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث بالاسم أو الإيميل أو الهاتف…"
          className="w-full bg-transparent text-body-md outline-none"
        />
      </div>

      {isLoading && <p className="text-caption text-on-surface-variant">جارٍ التحميل…</p>}

      {/* User rows */}
      <div className="space-y-3">
        {filtered.map((u) => (
          <UserRow key={u._id} user={u} busy={toggle.isPending} onToggle={() => toggle.mutate(u._id)} />
        ))}
      </div>

      {!isLoading && filtered.length === 0 && (
        <div className="rounded-2xl border border-outline-variant/60 bg-white p-10 text-center shadow-card">
          <span className="material-symbols-outlined mb-2 text-4xl text-on-surface-variant">group_off</span>
          <p className="text-body-md text-on-surface-variant">لا يوجد مستخدمون مطابقون.</p>
        </div>
      )}
    </div>
  );
}

function FilterCard({
  label,
  value,
  color,
  active,
  onClick,
}: {
  label: string;
  value: number;
  color: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1 rounded-2xl border p-5 text-center transition-all ${
        active
          ? "scale-[1.02] border-transparent bg-primary text-white shadow-lg ring-2 ring-primary/40"
          : "border-outline-variant/60 bg-white shadow-card hover:border-primary/50"
      }`}
    >
      <span className={`text-2xl font-bold md:text-3xl ${active ? "text-white" : color}`}>{value}</span>
      <span className={`text-caption font-medium ${active ? "text-white/85" : "text-on-surface-variant"}`}>{label}</span>
    </button>
  );
}

function UserRow({ user, busy, onToggle }: { user: AdminUser; busy: boolean; onToggle: () => void }) {
  const banned = user.isActive === false;
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-4 shadow-card transition-shadow hover:shadow-card-hover md:flex-row md:items-center md:justify-between">
      {/* Identity */}
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar image={user.image} label={user.name ?? user.email} />
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-on-surface">{user.name ?? "—"}</h3>
            {user.isVerified && (
              <span className="material-symbols-outlined text-[16px] text-sky-600" title="موثّق" style={{ fontVariationSettings: "'FILL' 1" }}>
                verified
              </span>
            )}
          </div>
          <p className="truncate text-caption text-on-surface-variant" dir="ltr">{user.email}</p>
        </div>
      </div>

      {/* Meta + actions */}
      <div className="flex items-center justify-between gap-6 border-t border-outline-variant/30 pt-3 md:border-t-0 md:pt-0">
        {user.phone && (
          <div className="hidden text-right sm:block">
            <span className="mb-0.5 block text-[11px] font-medium text-outline">الهاتف</span>
            <span className="text-sm font-semibold text-on-surface" dir="ltr">{user.phone}</span>
          </div>
        )}

        {user.createdAt && (
          <div className="hidden text-right md:block">
            <span className="mb-0.5 block text-[11px] font-medium text-outline">تاريخ الانضمام</span>
            <span className="text-sm font-semibold text-on-surface">{dateLabel(user.createdAt)}</span>
          </div>
        )}

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-semibold ${
            banned ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${banned ? "bg-rose-500" : "bg-emerald-500"}`} />
          {banned ? "محظور" : "نشط"}
        </span>

        {/* Activation toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={!banned}
            disabled={busy}
            onClick={onToggle}
            title={banned ? "إلغاء الحظر" : "حظر"}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40 ${
              banned ? "bg-outline-variant/60" : "bg-primary"
            }`}
          >
            <span
              className={`absolute top-[2px] h-5 w-5 rounded-full bg-white shadow transition-all ${
                banned ? "right-[2px]" : "right-[22px]"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
