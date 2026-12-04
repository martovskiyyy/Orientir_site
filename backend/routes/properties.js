import express from 'express';
import { supabase, supabaseAdmin } from '../config/supabase.js';

const router = express.Router();

// =============================================
// ПОЛУЧИТЬ ВСЕ АКТИВНЫЕ ОБЪЯВЛЕНИЯ
// =============================================
router.get('/', async (req, res) => {
    try {
        console.log('📥 GET /api/properties');
        
        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('status', 'active')
            .order('created_at', { ascending: false })
            .limit(50);

        if (error) {
            console.error('❌ Ошибка Supabase:', error);
            return res.json({ success: true, data: [] });
        }

        res.json({ success: true, data: data || [] });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.json({ success: true, data: [] });
    }
});

// =============================================
// ПОЛУЧИТЬ ОБЪЯВЛЕНИЕ ПО ID
// =============================================
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error || !data) {
            return res.status(404).json({ success: false, error: 'Объявление не найдено' });
        }

        res.json({ success: true, data });
        
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
});

// =============================================
// ПОЛУЧИТЬ ОБЪЯВЛЕНИЯ ТЕКУЩЕГО РИЕЛТОРА
// =============================================
router.get('/my/all', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        
        if (userError || !user) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .eq('realtor_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            return res.json({ success: true, data: [] });
        }

        res.json({ success: true, data: data || [] });
        
    } catch (error) {
        res.json({ success: true, data: [] });
    }
});

// =============================================
// СОЗДАТЬ ОБЪЯВЛЕНИЕ - ИСПРАВЛЕНО (УБРАНА ОШИБКА RPC)
// =============================================
router.post('/', async (req, res) => {
    try {
        console.log('📥 POST /api/properties');
        
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        
        if (userError || !user) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        // ПРОВЕРЯЕМ ПРОФИЛЬ
        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .maybeSingle();

        // Если профиля нет - создаем
        if (!profile) {
            console.log('🆕 Создаем профиль');
            
            const profileData = {
                id: user.id,
                email: user.email,
                role: 'realtor',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };

            const { error: createError } = await supabase
                .from('profiles')
                .insert([profileData]);

            if (createError) {
                console.error('❌ Ошибка создания профиля:', createError);
                return res.status(500).json({ 
                    success: false, 
                    error: 'Ошибка создания профиля' 
                });
            }
        }

        const propertyData = req.body;
        
        const { data, error } = await supabase
            .from('properties')
            .insert([{
                ...propertyData,
                realtor_id: user.id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) {
            console.error('❌ Ошибка вставки:', error);
            return res.status(400).json({ success: false, error: error.message });
        }

        res.status(201).json({ success: true, data });
        
    } catch (error) {
        console.error('❌ Ошибка:', error);
        res.status(500).json({ success: false, error: 'Внутренняя ошибка сервера' });
    }
});

// =============================================
// ОБНОВИТЬ ОБЪЯВЛЕНИЕ
// =============================================
router.put('/:id', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        
        if (userError || !user) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const { id } = req.params;
        const propertyData = req.body;

        const { data, error } = await supabase
            .from('properties')
            .update({
                ...propertyData,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .eq('realtor_id', user.id)
            .select()
            .single();

        if (error) {
            return res.status(400).json({ success: false, error: error.message });
        }

        res.json({ success: true, data });
        
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
});

// =============================================
// УДАЛИТЬ ОБЪЯВЛЕНИЕ
// =============================================
router.delete('/:id', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error: userError } = await supabase.auth.getUser(token);
        
        if (userError || !user) {
            return res.status(401).json({ success: false, error: 'Не авторизован' });
        }

        const { id } = req.params;

        const { error } = await supabase
            .from('properties')
            .delete()
            .eq('id', id)
            .eq('realtor_id', user.id);

        if (error) {
            return res.status(400).json({ success: false, error: error.message });
        }

        res.json({ success: true, message: 'Объявление удалено' });
        
    } catch (error) {
        res.status(500).json({ success: false, error: 'Ошибка сервера' });
    }
});

export default router;