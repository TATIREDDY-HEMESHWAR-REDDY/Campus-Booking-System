const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    facility: { type: mongoose.Schema.Types.ObjectId, ref: "Facility", required: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    slot: { type: String, required: true }, // HH:MM-HH:MM
    status: { type: String, enum: ["pending", "approved", "rejected", "cancelled"], default: "pending" },
    // true while the booking holds the slot (pending or approved)
    active: { type: Boolean, default: true },
    decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reason: { type: String, maxlength: 300 },
  },
  { timestamps: true }
);

// One active booking per facility/date/slot, enforced by the database itself,
// so two students clicking at the same moment can't both get the slot.
bookingSchema.index({ facility: 1, date: 1, slot: 1 }, { unique: true, partialFilterExpression: { active: true } });

module.exports = mongoose.model("Booking", bookingSchema);
