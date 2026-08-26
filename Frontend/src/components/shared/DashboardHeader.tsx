import Link from "next/link";

// The gradient welcome banner that opens every portal dashboard. The oversized
// watermark icon is decorative only and is clipped by the card's own overflow.
export function DashboardHeader({
  title,
  subtitle,
  watermark,
  action,
}: {
  title: string;
  subtitle: string;
  watermark?: string;
  action?: { href: string; label: string; icon: string };
}) {
  return (
    <header className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-l from-primary to-primary-container p-6 text-white shadow-card md:p-8">
      <div className="relative z-10">
        <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
        <p className="mt-1 text-white/85">{subtitle}</p>
      </div>

      {action && (
        <Link
          href={action.href}
          className="relative z-10 flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2.5 text-label-md font-medium backdrop-blur transition-colors hover:bg-white/25"
        >
          <span className="material-symbols-outlined text-[20px]">{action.icon}</span>
          {action.label}
        </Link>
      )}

      {watermark && (
        <span className="material-symbols-outlined pointer-events-none absolute -left-4 -top-4 text-[140px] text-white/10">
          {watermark}
        </span>
      )}
    </header>
  );
}
