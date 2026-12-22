const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  gender: u.gender,
  facility: u.facility,
});
const sign = (u) => jwt.sign({ sub: u._id.toString() }, process.env.JWT_SECRET, { expiresIn: "8h" });

// Public sign-up only creates students. Staff accounts are created by an admin.
router.post("/register", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const gender = req.body.gender;
    if (!name || !EMAIL_RE.test(email)) return res.status(400).json({ message: "Enter your name and a valid email" });
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    if (!["male", "female"].includes(gender)) return res.status(400).json({ message: "Select male or female (used for hostel facilities)" });
    if (await User.exists({ email })) return res.status(409).json({ message: "An account with this email already exists" });

    const user = await User.create({ name, email, gender, role: "student", password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const user = await User.findOne({ email }).select("+password");
    // Same answer for unknown email and wrong password.
    if (!user || !(await bcrypt.compare(String(req.body.password || ""), user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    await user.populate("facility", "name location");
    res.json({ token: sign(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res) => {
  await req.user.populate("facility", "name location");
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
module.exports.publicUser = publicUser;
