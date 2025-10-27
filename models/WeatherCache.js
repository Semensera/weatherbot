const mongoose = require('mongoose');

const WeatherCacheSchema = new mongoose.Schema({
    city: String,
    forecast: Object,
    createdAt: { type: Date, expires: 3600, default: Date.now } // Автоочищення раз в годину
});

module.exports = mongoose.model('WeatherCache', WeatherCacheSchema);
