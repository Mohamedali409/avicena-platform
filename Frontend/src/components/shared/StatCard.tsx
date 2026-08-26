import Link from "next/link";

export type StatTint = "primary" | "green" | "amber" | "blue" | "rose";

// Icon chip colours. Keep these in sync across every portal dashboard so a
// "count" card reads the same whether the viewer is an admin or a pharmacy.
export const STAT_TINT: Record<StatTint, string> = {
  primary: "bg-primary-container/20 text-primary-container",
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  blue: "bg-blue-100 text-blue-700",
  rose: "bg-rose-100 text-rose-700",
};

const CARD =
  "flex flex-col gap-4 rounded-2xl border border-outline-variant/60 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover";

export function StatCard({
  icon,
  label,
  value,
  tint = "primary",
  href,
  trend,
}: {
  icon: string;
  label: string;
  value: number | string;
  tint?: StatTint;
  href?: string;
  /** Percentage change against the previous period; sign decides the colour. */
  trend?: number | null;
}) {
  const inner = (
    <>
      <div className="flex items-start justify-between">
        <div className={`w-fit rounded-xl p-3 ${STAT_TINT[tint]}`}>
          <span
            className="material-symbols-outlined text-[26px]"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            {icon}
          </span>
        </div>
        {trend != null && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
              trend >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            <span className="material-symbols-outlined text-[13px]">
              {trend >= 0 ? "trending_up" : "trending_down"}
            </span>
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div>
        <p className="mb-1 text-caption text-on-surface-variant">{label}</p>
        <p className="text-2xl font-bold text-on-surface">{value}</p>
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={CARD}>
      {inner}
    </Link>
  ) : (
    <div className={CARD}>{inner}</div>
  );
}
