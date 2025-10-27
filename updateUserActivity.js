const User = require('./models/User'); //  модель користувача

async function updateUserActivity(userId, deviceInfo) {
    try {
        await User.findOneAndUpdate(
            { userId },
            { lastLogin: new Date(), deviceInfo },
            { upsert: true, new: true }
        );
    } catch (error) {
        console.error('❌ Помилка оновлення активності користувача:', error);
    }
}

module.exports = updateUserActivity;
