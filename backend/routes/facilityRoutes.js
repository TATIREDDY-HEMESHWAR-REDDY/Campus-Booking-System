const express = require("express");
const mongoose = require("mongoose");
const Facility = require("../models/Facility");
const Booking = require("../models/Booking");
const { requireAuth, requireRole } = require("../middleware/auth");
const { bookable, nowParts } = require("../utils/time");

const router = express.Router();
router.use(requireAuth);

// Students only see facilities open to them.
const visibleTo = (user) => (user.role === "student" ? { gender: { $in: ["all", user.gender] } } : {});

router.get("/", async (req, res, next) => {
  try {
    res.json(await Facility.find(visibleTo(req.user)).sort({ name: 1 }));
  } catch (err) {
    next(err);
  }
});

// Slot availability for one day: which slots are free, taken or already past.
router.get("/:id/availability", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Facility not found" });
    const facility = await Facility.findOne({ _id: req.params.id, ...visibleTo(req.user) });
    if (!facility) return res.status(404).json({ message: "Facility not found" });
    const date = String(req.query.date || nowParts().date);

    const taken = await Booking.find({ facility: facility._id, date, active: true }).select("slot student");
    const bySlot = new Map(taken.map((b) => [b.slot, b]));
    const slots = facility.slots.map((slot) => {
      const b = bySlot.get(slot);
      const blocked = bookable(date, slot);
      return {
        slot,
        state: b ? (b.student.equals(req.user._id) ? "yours" : "taken") : blocked ? "unavailable" : "free",
        note: b ? undefined : blocked || undefined,
      };
    });
    res.json({ facility, date, slots });
  } catch (err) {
    next(err);
  }
});

router.post("/", requireRole("admin"), async (req, res, next) => {
  try {
    const { name, location, gender = "all", slots } = req.body;
    if (await Facility.exists({ name })) return res.status(409).json({ message: "A facility with this name already exists" });
    const facility = await Facility.create({ name, location, gender, slots });
    res.status(201).json(facility);
  } catch (err) {
    if (err.name === "ValidationError") return res.status(400).json({ message: Object.values(err.errors)[0].message });
    next(err);
  }
});

module.exports = router;
