import express from 'express';
import { supabaseAdmin } from '../config/supabase.js';

const router = express.Router();

const requireAdmin = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.status(401).json({ error: 'Не авторизован' });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
        
        if (error || !user) {
            return res.status(401).json({ error: 'Не авторизован' });
        }

        const { data: profile, error: profileError } = await supabaseAdmin
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .single();

        if (profileError || !profile || profile.role !== 'admin') {
            return res.status(403).json({ error: 'Требуются права администратора' });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
};

// =============================================
// ПОЛУЧЕНИЕ ВСЕХ РИЕЛТОРОВ (БЕЗ ПОКУПАТЕЛЕЙ)
// =============================================
router.get('/realtors', requireAdmin, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('profiles')
            .select('id, email, first_name, last_name, phone, created_at')
            .eq('role', 'realtor')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({ success: true, data: data || [] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// СОЗДАНИЕ НОВОГО РИЕЛТОРА
// =============================================
router.post('/realtors', requireAdmin, async (req, res) => {
    try {
        const { email, password, firstName, lastName, phone } = req.body;

        if (!email || !password || !firstName || !lastName) {
            return res.status(400).json({ 
                success: false, 
                error: 'Заполните все обязательные поля' 
            });
        }

        // 1. Создаем пользователя в auth.users
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { 
                first_name: firstName, 
                last_name: lastName, 
                role: 'realtor' 
            }
        });

        if (authError) {
            return res.status(400).json({ 
                success: false, 
                error: authError.message 
            });
        }

        // 2. ТРИГГЕР сам создаст профиль, но на всякий случай делаем upsert
        const { error: upsertError } = await supabaseAdmin
            .from('profiles')
            .upsert({
                id: authData.user.id,
                email,
                first_name: firstName,
                last_name: lastName,
                phone: phone || null,
                role: 'realtor',
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' });

        if (upsertError) {
            console.error('Ошибка создания профиля:', upsertError);
        }

        res.json({
            success: true,
            message: 'Риелтор успешно создан',
            realtor: {
                id: authData.user.id,
                email,
                name: `${firstName} ${lastName}`,
                tempPassword: password,
                phone: phone || null
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Внутренняя ошибка сервера' });
    }
});

// =============================================
// УДАЛЕНИЕ РИЕЛТОРА
// =============================================
router.delete('/realtors/:id', requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;

        // Сначала удаляем из auth (каскадно удалит из profiles)
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
        
        if (authError) throw authError;

        res.json({ success: true, message: 'Риелтор удален' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// СТАТИСТИКА ДЛЯ АДМИНА
// =============================================
router.get('/stats', requireAdmin, async (req, res) => {
    try {
        const { count: totalRealtors } = await supabaseAdmin
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('role', 'realtor');

        const { count: totalActiveProperties } = await supabaseAdmin
            .from('properties')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active');

        const { count: totalDrafts } = await supabaseAdmin
            .from('properties')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'draft');

        res.json({
            success: true,
            data: { 
                totalRealtors: totalRealtors || 0, 
                totalActiveProperties: totalActiveProperties || 0, 
                totalDrafts: totalDrafts || 0
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;
// =============================================
// ОЧИСТКА НЕИСПОЛЬЗУЕМЫХ ФОТО (ТОЛЬКО ДЛЯ АДМИНА)
// =============================================
router.post('/cleanup-photos', requireAdmin, async (req, res) => {
    try {
        const { cleanupUnusedPhotos } = await import('../utils/cleanup.js');
        const result = await cleanupUnusedPhotos();
        res.json({ 
            success: true, 
            message: `Удалено ${result.deleted} неиспользуемых фото`,
            ...result 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});