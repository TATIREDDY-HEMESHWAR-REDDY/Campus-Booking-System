const express = require("express");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Facility = require("../models/Facility");
const { requireAuth, requireRole } = require("../middleware/auth");
const { bookable, nowParts } = require("../utils/time");

const router = express.Router();
router.use(requireAuth);

const MAX_ACTIVE_PER_STUDENT = Number(process.env.MAX_ACTIVE_BOOKINGS || 3);
const populated = (q) => q.populate("facility", "name location").populate("student", "name email").populate("decidedBy", "name role");

async function freeSlots(facility, date) {
  const taken = new Set((await Booking.find({ facility: facility._id, date, active: true }).select("slot")).map((b) => b.slot));
  return facility.slots.filter((s) => !taken.has(s) && !bookable(date, s));
}

// Student requests a slot
router.post("/", requireRole("student"), async (req, res, next) => {
  try {
    const { facilityId, date, slot } = req.body;
    if (!mongoose.isValidObjectId(facilityId)) return res.status(404).json({ message: "Facility not found" });
    const facility = await Facility.findById(facilityId);
    if (!facility || !(facility.gender === "all" || facility.gender === req.user.gender)) {
      return res.status(404).json({ message: "Facility not found" });
    }
    if (!facility.slots.includes(slot)) return res.status(400).json({ message: "Choose one of this facility's slots" });
    const problem = bookable(String(date), slot);
    if (problem) return res.status(400).json({ message: problem });

    const { date: today } = nowParts();
    const upcoming = await Booking.countDocuments({ student: req.user._id, active: true, date: { $gte: today } });
    if (upcoming >= MAX_ACTIVE_PER_STUDENT) {
      return res.status(429).json({ message: `You can hold at most ${MAX_ACTIVE_PER_STUDENT} upcoming bookings. Cancel one first.` });
    }

    try {
      const booking = await Booking.create({ student: req.user._id, facility: facility._id, date, slot });
      res.status(201).json(await populated(Booking.findById(booking._id)));
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: "Someone just booked that slot", suggestions: await freeSlots(facility, date) });
      }
      throw err;
    }
  } catch (err) {
    next(err);
  }
});

router.get("/mine", requireRole("student"), async (req, res, next) => {
  try {
    res.json(await populated(Booking.find({ student: req.user._id }).sort({ date: -1, slot: -1 })));
  } catch (err) {
    next(err);
  }
});

// Staff see bookings for their own facility only; admins see everything.
router.get("/manage", requireRole("staff", "admin"), async (req, res, next) => {
  try {
    const filter = req.user.role === "staff" ? { facility: req.user.facility } : {};
    if (req.query.status) filter.status = String(req.query.status);
    res.json(await populated(Booking.find(filter).sort({ date: 1, slot: 1 })));
  } catch (err) {
    next(err);
  }
});

async function load(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Booking not found" });
    const booking = await Booking.findById(req.params.id);
    const u = req.user;
    const allowed =
      booking &&
      (u.role === "admin" ||
        (u.role === "staff" && u.facility && booking.facility.equals(u.facility)) ||
        (u.role === "student" && booking.student.equals(u._id)));
    if (!allowed) return res.status(404).json({ message: "Booking not found" });
    req.booking = booking;
    next();
  } catch (err) {
    next(err);
  }
}

async function decide(req, res, next, status) {
  try {
    const b = req.booking;
    if (b.status !== "pending") return res.status(409).json({ message: `Booking is already ${b.status}` });
    if (status === "rejected") {
      const reason = String(req.body.reason || "").trim();
      if (!reason) return res.status(400).json({ message: "Give a reason so the student knows why" });
      b.reason = reason.slice(0, 300);
      b.active = false; // frees the slot for others
    }
    b.status = status;
    b.decidedBy = req.user._id;
    await b.save();
    res.json(await populated(Booking.findById(b._id)));
  } catch (err) {
    next(err);
  }
}

router.post("/:id/approve", requireRole("staff", "admin"), load, (req, res, next) => decide(req, res, next, "approved"));
router.post("/:id/reject", requireRole("staff", "admin"), load, (req, res, next) => decide(req, res, next, "rejected"));

router.post("/:id/cancel", requireRole("student"), load, async (req, res, next) => {
  try {
    const b = req.booking;
    if (!b.active) return res.status(409).json({ message: `Booking is already ${b.status}` });
    const { date: today, time } = nowParts();
    if (b.date < today || (b.date === today && b.slot.slice(0, 5) <= time)) {
      return res.status(409).json({ message: "This slot has already started" });
    }
    b.status = "cancelled";
    b.active = false;
    await b.save();
    res.json(await populated(Booking.findById(b._id)));
  } catch (err) {
    next(err);
  }
});

module.exports = router;
