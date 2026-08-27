import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "./modules/User/user.model.js";
import Doctor from "./modules/doctors/doctor.model.js";
import Lab from "./modules/labs/labs.model.js";

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL, {
    dbName: process.env.DB_NAME || "avicena",
  });
  console.log("✅ MongoDB Connected");
};

const hash = (plain) => bcrypt.hash(plain, 10);

const AVATAR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAABmJLR0QA/wD/AP+gvaeTAAAA60lEQVR4nO3BMQEAAADCoPVP7WsIoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAMBuAABHgAAAABJRU5ErkJggg==";

// ── Users ──────────────────────────────────────────────────
const USERS = [
  {
    name: "Super Admin",
    email: "admin@avicena.com",
    password: "Admin@1234",
    role: "admin",
    phone: "01000000001",
    gender: "Not selected",
    address: { line1: "Nasr City", line2: "Cairo", city: "Cairo" },
  },
  {
    name: "Mohamed Ali",
    email: "mohamed@test.com",
    password: "Patient@1234",
    role: "patient",
    phone: "01012345678",
    gender: "Not selected",
    dob: "1995-06-15",
    address: { line1: "Heliopolis", line2: "Cairo" },
  },
  {
    name: "Sara Ali",
    email: "sara@test.com",
    password: "Patient@1234",
    role: "patient",
    phone: "01087654321",
    gender: "Not selected",
    dob: "1998-03-22",
    address: { line1: "Maadi", line2: "Cairo" },
  },
  {
    name: "Omar Hassan",
    email: "omar@test.com",
    password: "Patient@1234",
    role: "patient",
    phone: "01156789012",
    gender: "Not selected",
    dob: "1990-11-05",
    address: { line1: "Dokki", line2: "Giza" },
  },
];

// ── Doctors ─────────────────────────────────────────────────
// استخدام نفس الـ field names الموجودة في doctor.model.js
// (Old inline DOCTORS/LABS arrays removed — data now in seed.doctors.js / seed.labs.js.)

// ══════════════════════════════════════════════════════════════
//  RUNNER
// ══════════════════════════════════════════════════════════════
const seed = async () => {
  try {
    await connectDB();

    console.log("\n🗑️  Clearing existing data...");
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Lab.deleteMany({}),
    ]);
    console.log("   Cleared: Users, Doctors, Labs");

    // ── Users ──────────────────────────────────────────────────
    console.log("\n👤 Seeding Users...");
    for (const u of USERS) {
      // Pre-activate seeded users so they can log in without an email code.
      await User.create({ ...u, password: await hash(u.password), isVerified: true, isActive: true });
      const icon = u.role === "admin" ? "🛡️" : "🙍";
      console.log(
        `   ${icon}  ${u.role.toUpperCase().padEnd(8)} — ${u.name} (${u.email})`,
      );
    }

    // ── Doctors & Labs ─────────────────────────────────────────
    // Collections were reset above; the FULL, consistent doctor/lab data is
    // seeded by seed.doctors.js + seed.labs.js (run together via `npm run seed`
    // → seed.all.js). Kept out of here so there's ONE source of truth.
    console.log("\n👨‍⚕️ Doctors & 🏥 Labs → seeded by seed.doctors.js / seed.labs.js");

    // ── Summary ────────────────────────────────────────────────
    console.log("\n════════════════════════════════════════════");
    console.log("✅ Seed completed!\n");
    console.log("📋 Login Credentials:");
    console.log("────────────────────────────────────────────");

    console.log("🛡️  ADMIN");
    console.log("   Email    : admin@avicena.com");
    console.log("   Password : Admin@1234");

    console.log("\n🙍 PATIENTS  (password: Patient@1234)");
    console.log("   mohamed@test.com");
    console.log("   sara@test.com");
    console.log("   omar@test.com");

    console.log("\n🩺 DOCTORS: doc0@avicena.com … / Doctor@1234  (seed.doctors.js)");
    console.log("🔬 LABS: lab0@avicena.com … / Lab@1234  (seed.labs.js)");
    console.log("💊 PHARMACIES: ph0@avicena.com … / Pharmacy@1234  (seed.pharmacies.js)");
    console.log("════════════════════════════════════════════\n");
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    if (err.errors) {
      Object.entries(err.errors).forEach(([field, e]) =>
        console.error(`   Field "${field}": ${e.message}`),
      );
    }
  } finally {
    await mongoose.disconnect();
    console.log("🔌 MongoDB disconnected");
    process.exit(0);
  }
};

seed();
