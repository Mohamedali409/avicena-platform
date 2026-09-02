// Additive labs seed — complete demo labs across governorates with test menus.
// Idempotent & self-cleaning: removes previous demo labs (lab<i>@avicena.com)
// then inserts fresh. Real labs (other emails) are untouched.
//   node src/seed.labs.js        (or: npm run seed:labs)
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Lab from "./modules/labs/labs.model.js";
import { GOVERNORATES } from "./shared/taxonomy.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

// Lab/medical facility placeholder photos (Unsplash — not real premises).
const IMAGES = [
  "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1581595219315-a187dd40c322?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80",
];

// Test catalogue — each lab gets a rotating slice of these.
const TESTS = [
  { name: "صورة دم كاملة (CBC)", price: 90, duration: "خلال ساعة", description: "تحليل مكونات الدم الأساسية" },
  { name: "سكر صائم", price: 40, duration: "خلال ساعة", description: "قياس مستوى الجلوكوز صائم" },
  { name: "وظائف كبد", price: 150, duration: "نفس اليوم", description: "ALT / AST / بيليروبين" },
  { name: "وظائف كلى", price: 130, duration: "نفس اليوم", description: "كرياتينين ويوريا" },
  { name: "تحليل بول كامل", price: 60, duration: "خلال ساعة", description: "فحص طبيعي وميكروسكوبي" },
  { name: "فيتامين د (25-OH)", price: 220, duration: "خلال 24 ساعة", description: "قياس مستوى فيتامين د" },
  { name: "وظائف الغدة الدرقية (TSH)", price: 180, duration: "نفس اليوم", description: "تقييم نشاط الغدة" },
  { name: "دهون كاملة (Lipid Profile)", price: 160, duration: "نفس اليوم", description: "كوليسترول ودهون ثلاثية" },
  { name: "أشعة عادية (X-Ray)", price: 200, duration: "فوري", description: "أشعة تشخيصية" },
  { name: "أشعة مقطعية (CT)", price: 1500, duration: "نفس اليوم", description: "تصوير مقطعي محوسب" },
  { name: "رنين مغناطيسي (MRI)", price: 2500, duration: "خلال 24 ساعة", description: "تصوير بالرنين" },
  { name: "سونار بطن", price: 300, duration: "فوري", description: "موجات صوتية تشخيصية" },
];

const CERTS = ["ISO 15189", "اعتماد وزارة الصحة", "CAP", "الجودة الشاملة"];

const LAB_NAMES = [
  "معمل البرج",
  "معامل المختبر",
  "معمل ألفا لاب",
  "معمل سبيد لاب",
  "معمل الشروق",
  "معامل رويال",
  "معمل النيل التشخيصي",
  "معمل المدينة",
  "معامل الحياة",
  "معمل السلام التشخيصي",
  "معامل المستقبل",
  "معمل الرعاية",
  "معامل الدلتا",
  "معمل الصفوة",
  "معامل الأمل",
  "معمل الوادي",
];

const pick = (arr, i) => arr[i % arr.length];

const buildLabs = () =>
  LAB_NAMES.map((name, i) => {
    const governorate = pick(GOVERNORATES, i);
    // rotating window of 7 tests per lab
    const tests = Array.from({ length: 7 }, (_, k) => pick(TESTS, i + k));
    return {
      name,
      email: `lab${i}@avicena.com`,
      password: "Lab@1234",
      image: pick(IMAGES, i),
      phone: `0102${String(2000000 + i).slice(-7)}`,
      address: { line1: `${governorate} - وسط البلد`, line2: name, city: governorate },
      certifications: [pick(CERTS, i), pick(CERTS, i + 1)],
      tests,
      workingHours: { from: "08:00", to: "22:00" },
      isVerified: true,
      isActive: true,
    };
  });

const run = async () => {
  await connectDB();

  const del = await Lab.deleteMany({ email: { $regex: /^lab\d+@avicena\.com$/ } });

  const labs = buildLabs();
  for (const l of labs) {
    l.password = await bcrypt.hash(l.password, 10);
  }
  await Lab.insertMany(labs);

  console.log(`✅ Labs seeded — removed ${del.deletedCount} old demo, inserted ${labs.length}`);
  console.log("   Login: lab0@avicena.com … lab15@avicena.com / Lab@1234");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Labs seed failed:", err);
  process.exit(1);
});
