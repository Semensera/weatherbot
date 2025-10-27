const axios = require('axios');
const WeatherCache = require('./models/WeatherCache');

async function getWeather(city) {
    const cachedData = await WeatherCache.findOne({ city });

    if (cachedData) {
        console.log('♻️ Використано кешовані дані');
        return cachedData.forecast;
    }

    try {
        const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&lang=ua&appid=${process.env.WEATHER_API_KEY}`;
        const { data } = await axios.get(url);

        const forecast = data.list.map(item => ({
            time: item.dt_txt,
            temp: item.main.temp,
            weather: item.weather[0].description
        }));

        await WeatherCache.create({ city, forecast });

        return forecast;
    } catch (error) {
        console.error('❌ Помилка отримання прогнозу:', error);
        return null;
    }
}

module.exports = getWeather;
