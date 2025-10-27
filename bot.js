require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');
const connectDB = require('./db');
const getWeather = require('./weather');
const User = require('./models/User');
const updateUserActivity = require('./updateUserActivity');

const bot = new Telegraf(process.env.BOT_TOKEN);

// Встановлюємо кнопки меню
bot.telegram.setMyCommands([
    { command: '/start', description: 'Запуск бота' },
    { command: '/menu', description: '📜 Меню останніх міст' },
]);

// Стартове повідомлення
bot.start(async (ctx) => {
    const userId = ctx.from.id;
    let user = await User.findOne({ userId });

    if (!user) {
        user = await User.create({ userId, lastCities: [] });
    }

    // 🔄 Оновлюємо активність користувача
    const deviceInfo = `${ctx.from.first_name || ''} ${ctx.from.last_name || ''} (${ctx.from.username || 'NoUsername'})`;
    updateUserActivity(userId, deviceInfo);

    ctx.reply(
        '👋 Привіт! Виберіть місто з меню або введіть нове:',
        Markup.keyboard(['/menu']).resize()
    );
});

// Меню останніх міст
bot.command('menu', async (ctx) => {
    const userId = ctx.from.id;
    let user = await User.findOne({ userId });

    if (!user || user.lastCities.length === 0) {
        return ctx.reply('📭 Історія порожня. Введіть назву міста!');
    }

    ctx.reply(
        '📜 Останні 5 міст:',
        Markup.keyboard(
            user.lastCities.map(city => [city]).concat([['/menu']])
        ).resize()
    );
});

// Обробка введених міст (включаючи вибір з меню)
bot.on('text', async (ctx) => {
    const userId = ctx.from.id;
    const city = ctx.message.text.trim();

    if (city === '/menu') return;

    let user = await User.findOne({ userId });
    if (!user) {
        user = await User.create({ userId, lastCities: [] });
    }

    if (!user.lastCities.includes(city)) {
        user.lastCities.unshift(city);
        user.lastCities = user.lastCities.slice(0, 5);
        await user.save();
    }

    ctx.reply(
        `🔍 Виберіть тип прогнозу для *${city}*`,
        Markup.inlineKeyboard([
            [Markup.button.callback('📆 По днях', `forecast_days_${city}`)],
            [Markup.button.callback('⏳ По годинах', `forecast_hours_${city}`)]
        ])
    );
});

// Прогноз по днях
bot.action(/forecast_days_(.+)/, async (ctx) => {
    const city = ctx.match[1];
    const forecast = await getWeather(city);
    if (!forecast) return ctx.reply('❌ Не вдалося отримати прогноз.');

    const dailyForecast = {};
    forecast.forEach(item => {
        const date = item.time.split(' ')[0];
        if (!dailyForecast[date]) dailyForecast[date] = { temps: [], descriptions: [] };
        dailyForecast[date].temps.push(item.temp);
        dailyForecast[date].descriptions.push(item.weather);
    });

    let response = `📆 Прогноз погоди для *${city}* по днях:\n\n`;
    Object.keys(dailyForecast).slice(0, 3).forEach(date => {
        const avgTemp = (
            dailyForecast[date].temps.reduce((sum, temp) => sum + temp, 0) / 
            dailyForecast[date].temps.length
        ).toFixed(1);
        response += `📅 ${date} - 🌡️ ${avgTemp}°C, ${dailyForecast[date].descriptions[0]}\n`;
    });

    await ctx.replyWithMarkdown(response);
    ctx.answerCbQuery();
});

// Прогноз по годинах
bot.action(/forecast_hours_(.+)/, async (ctx) => {
    const city = ctx.match[1];
    const forecast = await getWeather(city);
    if (!forecast) return ctx.reply('❌ Не вдалося отримати прогноз.');

    let response = `⏳ Прогноз погоди для *${city}* на найближчі 6 годин:\n\n`;
    forecast.slice(0, 6).forEach(item => {
        response += `🕒 ${item.time} - 🌡️ ${item.temp}°C, ${item.weather}\n`;
    });

    await ctx.replyWithMarkdown(response);
    ctx.answerCbQuery();
});

// Запуск бота
(async () => {
    await connectDB();
    bot.launch();
    console.log('🚀 Бот запущено');
})();
