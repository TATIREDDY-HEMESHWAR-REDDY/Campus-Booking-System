const mongoose = require("mongoose");

const SLOT_RE = /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;

const facilitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    // "all" = open to everyone; otherwise only students of that gender can book
    gender: { type: String, enum: ["male", "female", "all"], default: "all" },
    // Bookable time slots each day, e.g. "06:00-07:00"
    slots: {
      type: [String],
      validate: { validator: (v) => v.length > 0 && v.every((s) => SLOT_RE.test(s)), message: "Slots must look like 06:00-07:00" },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Facility", facilitySchema);
module.exports.SLOT_RE = SLOT_RE;
