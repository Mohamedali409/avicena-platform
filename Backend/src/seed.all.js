// Runs every seed in order, each in its own process (connects + exits on its own).
//   node src/seed.all.js        (or: npm run seed:all)
//
// ⚠️ Order matters: seed.js runs first and RESETS the base collections
// (users / doctors / labs) then seeds admin + a sample patient. The additive
// seeds (doctors / labs / pharmacies) build the full demo dataset on top.
// seed.pharmacies.js owns pharmacies + the product catalog + inventory + a
// sample coupon/order — the single canonical pharmacy-domain seed.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

// [file, label]
const STEPS = [
  ["seed.js", "الأساس (أدمن + مريض + معامل/أطباء أوليّة) — يعيد التهيئة"],
  ["seed.doctors.js", "52 دكتور عبر 13 تخصص"],
  ["seed.labs.js", "معامل بالتحاليل عبر المحافظات"],
  ["seed.pharmacies.js", "12 صيدلية + كتالوج 26 منتج + مخزون + كوبون/طلب"],
  ["seed.journeys.js", "رحلات المرضى: مواعيد/تقارير/أدوية/طلبات/تحاليل مترابطة"],
];

console.log("🌱 Running all seeds in order...\n");

for (const [file, label] of STEPS) {
  console.log(`\n▶ ${file} — ${label}`);
  const res = spawnSync(process.execPath, [path.join(dir, file)], {
    stdio: "inherit",
  });
  if (res.status !== 0) {
    console.error(`\n❌ ${file} failed (exit ${res.status}). Stopping.`);
    process.exit(1);
  }
}

console.log("\n✅ All seeds completed successfully.");
