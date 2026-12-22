const mongoose = require("mongoose");

// One collection for every account. Students have a gender (facilities can be
// gender-specific, e.g. hostel gyms); staff manage exactly one facility.
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["student", "staff", "admin"], default: "student" },
    gender: { type: String, enum: ["male", "female"] },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: "Facility" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
