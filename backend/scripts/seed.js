// Demo facilities and one account per role. Safe to run more than once.
// Usage: npm run seed   (uses MONGO_URI and SEED_PASSWORD from .env)
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Facility = require("../models/Facility");

const hourly = (from, to) => Array.from({ length: to - from }, (_, i) => {
  const h = String(from + i).padStart(2, "0");
  const n = String(from + i + 1).padStart(2, "0");
  return `${h}:00-${n}:00`;
});

const FACILITIES = [
  { name: "Library Study Room 1", location: "Central Library, 2nd floor", gender: "all", slots: hourly(8, 22) },
  { name: "Badminton Court A", location: "Sports Complex", gender: "all", slots: hourly(6, 22) },
  { name: "Boys Hostel Gym", location: "A Block, ground floor", gender: "male", slots: hourly(5, 23) },
  { name: "Girls Hostel Gym", location: "L Block, ground floor", gender: "female", slots: hourly(5, 23) },
];

async function seed() {
  const password = await bcrypt.hash(process.env.SEED_PASSWORD || "Demo@12345", 12);
  const facilities = {};
  for (const f of FACILITIES) {
    facilities[f.name] = await Facility.findOneAndUpdate({ name: f.name }, { $setOnInsert: f }, { upsert: true, new: true });
  }
  const users = [
    { name: "Demo Admin", email: "admin@demo.test", role: "admin" },
    { name: "Ravi (Sports staff)", email: "sports.staff@demo.test", role: "staff", facility: facilities["Badminton Court A"]._id },
    { name: "Meena (Library staff)", email: "library.staff@demo.test", role: "staff", facility: facilities["Library Study Room 1"]._id },
    { name: "Arjun", email: "arjun@demo.test", role: "student", gender: "male" },
    { name: "Priya", email: "priya@demo.test", role: "student", gender: "female" },
  ];
  for (const u of users) {
    await User.updateOne({ email: u.email }, { $setOnInsert: { ...u, password } }, { upsert: true });
  }
  console.log(`Demo data ready: ${FACILITIES.length} facilities, users ${users.map((u) => u.email).join(", ")}`);
}

module.exports = { seed };

if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(seed)
    .then(() => mongoose.disconnect())
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
