const express = require("express");
const Booking = require("../models/Booking");
const Facility = require("../models/Facility");
const router = express.Router();

// Book a facility
router.post("/book", async (req, res) => {
  const { studentEmail, facility, gender, slot } = req.body;

  try {
    // Find the facility by name and gender
    const facilityData = await Facility.findOne({ name: facility, gender });
    if (!facilityData) 
      return res.status(404).json({ message: "Facility not found for the specified gender" });

    // Check if the slot is already booked
    const existingBooking = await Booking.findOne({
      facility: facilityData.name, // Using facility name instead of ID
      "slot.date": slot.date,
      "slot.time": slot.time,
    });

    if (existingBooking) {
      const availableSlots = facilityData.availableSlots.filter((t) => t !== slot.time);
      return res.status(400).json({ message: "Slot unavailable", suggestions: availableSlots });
    }

    // Create a new booking
    const newBooking = new Booking({
      studentEmail,
      facility: facilityData.name, // Use facility name
      slot,
      status: "pending",
    });

    await newBooking.save();
    res.json({ message: "Booking requested", booking: newBooking });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get student bookings (shows all bookings of a student)
router.get("/student/:email", async (req, res) => {
  try {
    const bookings = await Booking.find({ studentEmail: req.params.email });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get only pending bookings for staff dashboard
router.get("/staff", async (req, res) => {
  try {
    const bookings = await Booking.find({ status: "pending" }); // Fetch only pending ones
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Staff updates booking status (accept/reject)
router.put("/update/:id", async (req, res) => {
  const { status } = req.body;

  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = status;
    await booking.save();

    res.json({ message: `Booking ${status}`, booking });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
