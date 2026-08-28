// Whether a pharmacy is open right now, from its working hours. Handles
// overnight ranges (e.g. 22:00 → 06:00) and 24h (00:00 → 23:59).
const toMin = (t?: string) => {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h)) return null;
  return h * 60 + (m || 0);
};

export function openStatus(wh?: { from?: string; to?: string }): {
  open: boolean;
  label: string;
  hours?: string;
} {
  const from = toMin(wh?.from);
  const to = toMin(wh?.to);
  if (from == null || to == null) return { open: false, label: "التوقيت غير محدد" };

  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const open = to >= from ? cur >= from && cur <= to : cur >= from || cur <= to;

  return {
    open,
    label: open ? "مفتوحة الآن" : "مغلقة الآن",
    hours: `${wh!.from} - ${wh!.to}`,
  };
}
