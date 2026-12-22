const express = require("express");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/User");
const Facility = require("../models/Facility");
const { requireAuth, requireRole } = require("../middleware/auth");
const { publicUser } = require("./authRoutes");

const router = express.Router();
router.use(requireAuth, requireRole("admin"));

// Admin creates a staff account and assigns it to one facility.
router.post("/staff", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const { facilityId } = req.body;
    if (!name || !email || password.length < 8) return res.status(400).json({ message: "Name, email and an 8+ character password are required" });
    if (!mongoose.isValidObjectId(facilityId) || !(await Facility.exists({ _id: facilityId }))) {
      return res.status(400).json({ message: "Choose an existing facility" });
    }
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists" });
    const staff = await User.create({ name, email, role: "staff", facility: facilityId, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ user: publicUser(staff) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
