// Additive doctor seed for the landing page. Unlike seed.js this does NOT wipe
// anything — it upserts ~40 demo doctors by email, so it is safe to re-run and
// safe to run against a DB that already has real data.
//
//   node src/seed.doctors.js         (or: npm run seed:doctors)
//
// Photos come from randomuser.me (placeholder portraits — not real people), so
// demo doctors have realistic faces without impersonating anyone.
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Doctor from "./modules/doctors/doctor.model.js";
import { GOVERNORATES, SPECIALTIES } from "./shared/taxonomy.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

const MALE = [
  "أحمد", "محمد", "خالد", "عمر", "طارق", "يوسف", "كريم", "حسام", "شريف", "وليد",
  "ماجد", "هشام", "عصام", "باسم", "رامي", "أدهم", "زياد", "نادر", "فادي", "سامح",
];
const FEMALE = [
  "منى", "دينا", "سارة", "ياسمين", "نهى", "هبة", "رشا", "مروة", "أمل", "ليلى",
  "نورا", "هدى", "إيمان", "سلمى", "ريم", "داليا", "غادة", "شيماء", "آية", "فاطمة",
];
const SURNAMES = [
  "إبراهيم", "يوسف", "سعد", "فاروق", "عبدالله", "حسن", "محمود", "السيد",
  "عبدالرحمن", "مصطفى", "رشيد", "الشناوي", "عز الدين", "بدر", "سليمان",
  "نجيب", "القاضي", "شعبان", "عامر", "زكي",
];
const DEGREES = ["دكتوراه (Ph.D)", "زمالة (Fellowship)", "ماجستير (MSc)"];

// Real "doctor in a white coat" photos (Unsplash), gendered to match the name.
const IMG = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=400&q=80`;
const MALE_DOCS = [
  IMG("photo-1612349317150-e413f6a5b16d"),
  IMG("photo-1622253692010-333f2da6031d"),
  IMG("photo-1537368910025-700350fe46c7"),
  IMG("photo-1631217868264-e5b90bb7e133"),
  IMG("photo-1607990281513-2c110a25bd8c"),
  IMG("photo-1666214280557-f1b5022eb634"),
];
const FEMALE_DOCS = [
  IMG("photo-1594824476967-48c8b964273f"),
  IMG("photo-1559839734-2b71ea197ec2"),
  IMG("photo-1582750433449-648ed127bb54"),
  IMG("photo-1591604021695-0c69b7c05981"),
  IMG("photo-1651008376811-b90baee60c1f"),
  IMG("photo-1638202993928-7267aad84c31"),
];

// Deterministic pick so re-running produces the same set (no Math.random).
const pick = (arr, i) => arr[i % arr.length];

const TOTAL = 52; // 13 specialties × 4 doctors each

const buildDoctors = () => {
  const docs = [];
  for (let i = 0; i < TOTAL; i++) {
    const spec = SPECIALTIES[i % SPECIALTIES.length];
    const governorate = GOVERNORATES[i % GOVERNORATES.length];
    const isMale = i % 2 === 0;
    const first = isMale ? pick(MALE, i * 3) : pick(FEMALE, i * 3);
    const surname = pick(SURNAMES, i * 7 + 1);
    const doctorName = `د. ${first} ${surname}`;
    const image = isMale ? pick(MALE_DOCS, i) : pick(FEMALE_DOCS, i);
    const years = 6 + (i % 20); // 6..25 years experience
    const fees = 150 + (i % 6) * 50; // 150..400
    const consultation_fees = 100 + (i % 4) * 50; // 100..250

    docs.push({
      doctorName,
      email: `doc${i}@avicena.com`,
      password: "Doctor@1234",
      image,
      phone: `0100${String(1000000 + i).slice(-7)}`,
      specialization: spec.ar,
      specialtyKey: spec.key,
      governorate,
      degree: pick(DEGREES, i),
      expertise: `استشاري ${spec.ar} — خبرة ${years} عامًا`,
      about: `${doctorName}، استشاري ${spec.ar} بخبرة تمتد لأكثر من ${years} عامًا في تشخيص وعلاج الحالات المختلفة، مع متابعة دقيقة للمريض عبر الكشف والاستشارة عن بُعد.`,
      available: true,
      isActive: true,
      isVerified: true,
      fees,
      consultation_fees,
      address: {
        line1: `عيادة ${first}`,
        line2: governorate,
        city: governorate,
      },
      date: Date.now() - i * 86400000,
      start_booked: {
        from: 9 + (i % 3), // 9..11
        to: 15 + (i % 5), // 15..19
        booking_period: i % 2 === 0 ? 30 : 20,
      },
    });
  }
  return docs;
};

const run = async () => {
  await connectDB();

  // Clean previous DEMO doctors only (both the old `doc.<key><i>@` and new
  // `doc<i>@` formats) so re-running is idempotent and never duplicates. Real
  // doctors the user added have their own emails and are untouched.
  const del = await Doctor.deleteMany({
    $or: [
      { email: { $regex: /^doc\d+@avicena\.com$/ } },
      { email: { $regex: /^doc\.[a-z_]+\d+@avicena\.com$/ } },
    ],
  });

  const docs = buildDoctors();
  for (const d of docs) {
    d.password = await bcrypt.hash(d.password, 10);
  }
  await Doctor.insertMany(docs);

  console.log(`✅ Doctors seeded — removed ${del.deletedCount} old demo, inserted ${docs.length}`);
  console.log("   Login: doc0@avicena.com … doc51@avicena.com / Doctor@1234");
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Doctor seed failed:", err);
  process.exit(1);
});
