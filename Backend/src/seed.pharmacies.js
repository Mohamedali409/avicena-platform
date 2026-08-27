// Additive pharmacies seed — demo pharmacies across governorates for the public
// browse page. Idempotent & self-cleaning (ph<i>@avicena.com). Does NOT touch
// the product-catalog seed (seed.pharmacy.js) or real pharmacies.
//   node src/seed.pharmacies.js        (or: npm run seed:pharmacies)
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Pharmacy from "./modules/pharmacy/pharmacy/pharmacy.model.js";
import { GOVERNORATES } from "./shared/taxonomy.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;
const IMAGES = [
  IMG("photo-1587854692152-cbe660dbde88"),
  IMG("photo-1576602976047-174e57a47881"),
  IMG("photo-1631549916768-4119b2e5f926"),
  IMG("photo-1585435557343-3b092031a831"),
];

const NAMES = [
  "صيدلية النور", "صيدلية الحياة", "صيدلية العزبي", "صيدلية سيف",
  "صيدلية رشدي", "صيدلية الدواء", "صيدلية المدينة", "صيدلية الشفاء",
  "صيدلية الرحمة", "صيدلية الأمل", "صيدلية النيل", "صيدلية الصحة",
];
const OWNERS = ["أحمد", "محمد", "سارة", "منى", "خالد", "هبة", "عمر", "دينا", "طارق", "ريم", "حسام", "ندى"];

const pick = (arr, i) => arr[i % arr.length];

const buildPharmacies = () =>
  NAMES.map((name, i) => {
    const governorate = pick(GOVERNORATES, i);
    return {
      pharmacyName: name,
      ownerName: `${pick(OWNERS, i)} ${name.replace("صيدلية ", "")}`,
      email: `ph${i}@avicena.com`,
      password: "Pharmacy@1234",
      phone: `0109${String(9000000 + i).slice(-7)}`,
      image: pick(IMAGES, i),
      address: { line1: `شارع ${i + 1} - وسط البلد`, line2: name, city: governorate },
      licenseNumber: `PH-DEMO-${1000 + i}`,
      description: `${name} — خدمة سريعة وتوصيل للأدوية على مدار الساعة في ${governorate}.`,
      isVerified: true,
      isActive: true,
      location: { type: "Point", coordinates: [31.2 + i * 0.01, 30.0 + i * 0.01] },
      workingHours: { from: i % 3 === 0 ? "00:00" : "09:00", to: i % 3 === 0 ? "23:59" : "23:00" },
      delivery: { available: true, fee: 10 + (i % 3) * 5, radiusKm: 10, minOrder: 50, etaMinutes: 30 + (i % 4) * 10 },
      pickup: { available: i % 2 === 0 },
      rating: { average: Number((4.5 + (i % 5) / 10).toFixed(1)), count: 40 + i * 12 },
    };
  });

const run = async () => {
  await connectDB();

  const del = await Pharmacy.deleteMany({ email: { $regex: /^ph\d+@avicena\.com$/ } });

  const list = buildPharmacies();
  for (const p of list) {
    p.password = await bcrypt.hash(p.password, 10);
  }
  await Pharmacy.insertMany(list);

  console.log(`✅ Pharmacies seeded — removed ${del.deletedCount} old demo, inserted ${list.length}`);
  console.log("   Login: ph0@avicena.com … ph11@avicena.com / Pharmacy@1234");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Pharmacies seed failed:", err);
  process.exit(1);
});
