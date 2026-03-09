const mongoose = require('mongoose');

const FacilitySchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    availableSlots: { type: [String], required: true }, // Available time slots
    gender: { type: String, required: true }
});

module.exports = mongoose.model('Facility', FacilitySchema);
