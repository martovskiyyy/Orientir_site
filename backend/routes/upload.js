import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Путь для сохранения файлов
const uploadDir = path.join(__dirname, '../../frontend/uplouds/properties');

// Создаем папку если нет
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log('📁 Создана папка для фото:', uploadDir);
}

// Настройка multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        cb(null, unique + ext);
    }
});

const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);
    } else {
        cb(new Error('Только изображения!'), false);
    }
};

const upload = multer({ 
    storage, 
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter
});

// POST /api/upload
router.post('/', upload.array('photos', 10), (req, res) => {
    console.log('📸 Получен запрос на /api/upload');
    
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, error: 'Нет файлов' });
    }
    
    const files = req.files.map(f => ({
        filename: f.filename,
        url: `/uplouds/properties/${f.filename}`
    }));
    
    console.log(`✅ Загружено ${files.length} фото`);
    res.json({ success: true, files });
});

// GET /api/upload/test - для проверки
router.get('/test', (req, res) => {
    res.json({ success: true, message: 'Upload route works!' });
});

export default router;