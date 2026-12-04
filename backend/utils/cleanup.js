    import fs from 'fs';
    import path from 'path';
    import { fileURLToPath } from 'url';
    import { supabaseAdmin } from '../config/supabase.js';

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    // Функция для очистки неиспользуемых фотографий
    export async function cleanupUnusedPhotos() {
        try {
            // Получаем все объявления
            const { data: properties, error } = await supabaseAdmin
                .from('properties')
                .select('photos');
            
            if (error) throw error;

            // Собираем все используемые фото
            const usedPhotos = new Set();
            properties.forEach(p => {
                if (p.photos && Array.isArray(p.photos)) {
                    p.photos.forEach(photo => {
                        if (photo.startsWith('/uplouds/properties/')) {
                            const filename = photo.split('/').pop();
                            usedPhotos.add(filename);
                        }
                    });
                }
            });

            // Путь к папке с фото
            const photosDir = path.join(__dirname, '../../frontend/uplouds/properties');
            
            if (!fs.existsSync(photosDir)) {
                return { deleted: 0 };
            }

            // Получаем все файлы в папке
            const files = fs.readdirSync(photosDir);
            
            let deletedCount = 0;
            files.forEach(file => {
                // Пропускаем, если файл используется
                if (usedPhotos.has(file)) return;
                
                // Пропускаем, если это не фото (например, .gitkeep)
                if (file === '.gitkeep') return;
                
                const filePath = path.join(photosDir, file);
                try {
                    fs.unlinkSync(filePath);
                    deletedCount++;
                    console.log(`🗑️ Удален неиспользуемый файл: ${file}`);
                } catch (err) {
                    console.error(`Ошибка удаления ${file}:`, err);
                }
            });

            return { deleted: deletedCount };
        } catch (error) {
            console.error('Ошибка очистки фото:', error);
            return { error: error.message };
        }
    }

    // Можно добавить маршрут для ручной очистки (только для админа)
    // или запускать по расписанию