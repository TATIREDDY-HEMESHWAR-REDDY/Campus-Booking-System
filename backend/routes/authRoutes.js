const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Student = require('../models/Student');
const Staff = require('../models/Staff');

const router = express.Router();

// Student Registration
router.post('/register/student', async (req, res) => {
    const { email, password, gender } = req.body;

    try {
        const existingUser = await Student.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new Student({ email, password: hashedPassword, gender });
        await newUser.save();

        res.status(201).json({ message: "Student registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// Staff Registration
router.post('/register/staff', async (req, res) => {
    const { email, password, assignedFacility } = req.body;

    try {
        const existingUser = await Staff.findOne({ email });
        if (existingUser) return res.status(400).json({ message: "User already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newStaff = new Staff({ email, password: hashedPassword, assignedFacility });
        await newStaff.save();

        res.status(201).json({ message: "Staff registered successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// User Login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await Student.findOne({ email }) || await Staff.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            { email: user.email, gender: user.gender, role: user.assignedFacility ? "staff" : "student" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );
        

        res.json({ token, role: user.assignedFacility ? "staff" : "student" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error });
    }
});

module.exports = router;
router.get('/test', (req, res) => {
    res.json({ message: "Auth route is working!" });
});
