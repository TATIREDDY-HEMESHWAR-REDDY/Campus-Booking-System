const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    assignedFacility: { type: String, required: true }
});

module.exports = mongoose.model('Staff', StaffSchema);
