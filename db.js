const mongoose = require('mongoose');

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI); // видалено застарілі параметри
        console.log('✅ Подключено к локальной MongoDB');
    } catch (error) {
        console.error('❌ Ошибка подключения к MongoDB:', error);
        process.exit(1);
    }
}

module.exports = connectDB;
