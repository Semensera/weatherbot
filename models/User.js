const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    userId: { type: Number, required: true, unique: true },
    lastCities: { type: [String], default: [] },
    lastLogin: { type: Date, default: Date.now }, // ласт використання
    deviceInfo: { type: String, default: 'Unknown' } // інфа про пристрій
});

module.exports = mongoose.model('User', UserSchema);
    