import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import fs from 'fs';

import authRoutes from './routes/auth.js';
import propertiesRoutes from './routes/properties.js';
import adminRoutes from './routes/admin.js';
import uploadRoutes from './routes/upload.js';
import leadsRoutes from './routes/leads.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware - УВЕЛИЧЕННЫЕ ЛИМИТЫ
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// =============================================
// ФРОНТЕНД - ОПРЕДЕЛЯЕМ ПУТЬ
// =============================================
let frontendPath = '';

const path1 = '/var/www/orientir48.ru/test/frontend';
const path2 = '/root/test/frontend';
const path3 = path.join(__dirname, '../frontend');

if (fs.existsSync(path1)) {
    frontendPath = path1;
    console.log('✅ Фронтенд найден в:', path1);
} else if (fs.existsSync(path2)) {
    frontendPath = path2;
    console.log('✅ Фронтенд найден в:', path2);
} else if (fs.existsSync(path3)) {
    frontendPath = path3;
    console.log('✅ Фронтенд найден в:', path3);
} else {
    console.error('❌ ФРОНТЕНД НЕ НАЙДЕН!');
    process.exit(1);
}

// =============================================
// СТАТИЧЕСКИЕ ФАЙЛЫ
// =============================================
app.use(express.static(frontendPath));
app.use('/uplouds', express.static(path.join(frontendPath, 'uplouds')));
app.use('/css', express.static(path.join(frontendPath, 'css')));
app.use('/js', express.static(path.join(frontendPath, 'js')));

// =============================================
// API МАРШРУТЫ
// =============================================
console.log('📌 Регистрация API маршрутов...');
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/leads', leadsRoutes);
console.log('✅ API маршруты зарегистрированы');

// =============================================
// ВСЕ ОСТАЛЬНЫЕ МАРШРУТЫ - index.html
// =============================================
app.get('*', (req, res) => {
    if (req.path.startsWith('/api/')) {
        console.log('❌ API не найден:', req.path);
        return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// =============================================
// ЗАПУСК СЕРВЕРА
// =============================================
app.listen(PORT, () => {
    console.log(`\n🚀 СЕРВЕР ЗАПУЩЕН НА http://localhost:${PORT}`);
    console.log(`📁 Фронтенд папка: ${frontendPath}`);
    console.log(`📄 index.html: ${path.join(frontendPath, 'index.html')}`);
    console.log(`📸 Upload route: /api/upload`);
    console.log(`📋 Leads route: /api/leads`);
    console.log(`📸 Папка для фото: ${path.join(frontendPath, 'uplouds/properties')}\n`);
});