const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  studentEmail: { type: String, required: true },
  facility: { type: String, required: true }, // Use facility name
  slot: { date: String, time: String },
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
  staffEmail: String,
});

module.exports = mongoose.model("Booking", BookingSchema);
