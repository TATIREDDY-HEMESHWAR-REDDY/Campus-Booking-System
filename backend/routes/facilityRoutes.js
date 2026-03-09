const express = require('express');
const Facility = require('../models/Facility');
const router = express.Router();

// Get all facilities
router.get('/', async (req, res) => {
    try {
        const facilities = await Facility.find();
        res.json(facilities);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// Get available slots for a facility based on gender
router.get('/:facilityName/:gender', async (req, res) => {
    const { facilityName, gender } = req.params;

    try {
        const facility = await Facility.findOne({ name: facilityName });
        if (!facility) return res.status(404).json({ message: "Facility not found" });

        res.json({
            location: facility.locations[gender],
            availableSlots: facility.availableSlots.filter(slot => slot.status === 'available')
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
// Add a new facility
router.post('/', async (req, res) => {
    try {
        const { name, location, availableSlots, gender } = req.body;

        if (!name || !location || !availableSlots || !gender) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const newFacility = new Facility({ name, location, availableSlots, gender });
        await newFacility.save();

        res.status(201).json({ message: "Facility added successfully", facility: newFacility });
    } catch (error) {
        console.error("Error adding facility:", error);
        res.status(500).json({ message: "Server error", error });
    }
});
router.get("/:name", async (req, res) => {
    try {
        const facilityName = req.params.name;
        const facility = await Facility.findOne({ name: facilityName });

        if (!facility) {
            return res.status(404).json({ message: "Facility not found" });
        }

        res.json({ availableSlots: facility.availableSlots });
    } catch (error) {
        console.error("Error fetching facility slots:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});


module.exports = router;
