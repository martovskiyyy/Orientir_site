import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const router = express.Router();

// Берем из .env
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const ADMIN_ID = process.env.TELEGRAM_ADMIN_ID;

console.log('========================================');
console.log('🔧 LEADS ROUTE INITIALIZED');
console.log('🤖 BOT_TOKEN:', BOT_TOKEN ? '✅ ' + BOT_TOKEN.substring(0, 10) + '...' : '❌ НЕ НАЙДЕН');
console.log('📢 CHAT_ID:', CHAT_ID || '❌ НЕ НАЙДЕН');
console.log('👤 ADMIN_ID:', ADMIN_ID || '❌ НЕ НАЙДЕН');
console.log('========================================');

// =============================================
// ТЕСТОВАЯ ОТПРАВКА
// =============================================
router.get('/test-send', async (req, res) => {
    console.log('🔍 Тестовая отправка...');
    
    const testMessage = `🧪 ТЕСТОВОЕ СООБЩЕНИЕ\n\n✅ Бот работает!\n🕐 ${new Date().toLocaleString('ru-RU')}\n\nЕсли вы видите это - всё настроено правильно!`;
    
    const groupSent = await sendToTelegram(CHAT_ID, testMessage);
    const adminSent = await sendToTelegram(ADMIN_ID, testMessage);
    
    res.json({ 
        success: groupSent || adminSent,
        group_sent: groupSent,
        admin_sent: adminSent,
        group_id: CHAT_ID,
        admin_id: ADMIN_ID
    });
});

// =============================================
// ОТПРАВКА ЗАЯВКИ
// =============================================
router.post('/cadastral-request', async (req, res) => {
    console.log('📋 Получена заявка:', req.body);
    
    try {
        const { serviceType, name, phone, cadastralNumber, address, comment } = req.body;

        if (!name || !phone) {
            return res.status(400).json({ 
                success: false, 
                error: 'Заполните имя и телефон' 
            });
        }

        const serviceName = serviceType === 'survey' ? 'МЕЖЕВАНИЕ' : 'ТЕХНИЧЕСКИЙ ПЛАН';
        
        let message = `🔔 НОВАЯ ЗАЯВКА\n`;
        message += `━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
        message += `📋 Услуга: ${serviceName}\n\n`;
        message += `👤 Клиент: ${name}\n`;
        message += `📞 Телефон: ${phone}\n`;

        if (cadastralNumber && cadastralNumber.trim()) {
            message += `\n🏷️ Кадастровый номер: ${cadastralNumber}`;
        }
        if (address && address.trim()) {
            message += `\n📍 Адрес: ${address}`;
        }
        if (comment && comment.trim()) {
            message += `\n💬 Комментарий: ${comment}`;
        }

        message += `\n\n━━━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `🕐 ${new Date().toLocaleString('ru-RU')}`;

        const sentToGroup = await sendToTelegram(CHAT_ID, message);
        const sentToAdmin = await sendToTelegram(ADMIN_ID, message);

        if (sentToGroup || sentToAdmin) {
            res.json({
                success: true,
                message: 'Заявка отправлена! С вами свяжутся'
            });
        } else {
            res.status(500).json({
                success: false,
                error: 'Ошибка отправки в Telegram'
            });
        }

    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({ 
            success: false, 
            error: 'Ошибка сервера' 
        });
    }
});

// =============================================
// ФУНКЦИЯ ОТПРАВКИ
// =============================================
async function sendToTelegram(chatId, message) {
    if (!BOT_TOKEN) {
        console.error('❌ BOT_TOKEN не задан!');
        return false;
    }
    
    if (!chatId) {
        console.error('❌ Chat ID не задан!');
        return false;
    }
    
    try {
        const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
        
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        const result = await response.json();
        
        if (result.ok) {
            console.log(`✅ Успешно отправлено в ${chatId}`);
            return true;
        } else {
            console.error(`❌ Ошибка: ${result.description}`);
            return false;
        }
        
    } catch (error) {
        console.error(`❌ Ошибка: ${error.message}`);
        return false;
    }
}

export default router;