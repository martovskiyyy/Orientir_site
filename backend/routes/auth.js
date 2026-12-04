import express from 'express';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// =============================================
// ТОЛЬКО ВХОД (РЕГИСТРАЦИЯ ЗАПРЕЩЕНА)
// =============================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        // Получаем профиль с ролью
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profileError || !profile) {
            // Если профиля нет, создаем его
            const { data: newProfile, error: createError } = await supabase
                .from('profiles')
                .insert({
                    id: data.user.id,
                    email: data.user.email,
                    role: data.user.user_metadata?.role || 'realtor',
                    first_name: data.user.user_metadata?.first_name || '',
                    last_name: data.user.user_metadata?.last_name || ''
                })
                .select()
                .single();

            if (createError) {
                return res.status(500).json({ 
                    success: false, 
                    error: 'Ошибка создания профиля' 
                });
            }

            return res.json({
                success: true,
                session: data.session,
                user: {
                    id: data.user.id,
                    email: data.user.email,
                    role: newProfile.role,
                    name: newProfile.first_name ? 
                        `${newProfile.first_name} ${newProfile.last_name}`.trim() : 
                        data.user.email
                }
            });
        }

        res.json({
            success: true,
            session: data.session,
            user: {
                id: data.user.id,
                email: data.user.email,
                role: profile.role,
                name: profile.first_name ? 
                    `${profile.first_name} ${profile.last_name}`.trim() : 
                    data.user.email
            }
        });
    } catch (error) {
        res.status(401).json({ 
            success: false, 
            error: 'Неверный email или пароль' 
        });
    }
});

// =============================================
// ВЫХОД
// =============================================
router.post('/logout', async (req, res) => {
    try {
        await supabase.auth.signOut();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// =============================================
// ПОЛУЧЕНИЕ ТЕКУЩЕГО ПОЛЬЗОВАТЕЛЯ
// =============================================
router.get('/me', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) {
            return res.json({ success: true, user: null });
        }

        const token = authHeader.replace('Bearer ', '');
        const { data: { user }, error } = await supabase.auth.getUser(token);

        if (error || !user) {
            return res.json({ success: true, user: null });
        }

        const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (!profile) {
            return res.json({ success: true, user: null });
        }

        res.json({
            success: true,
            user: {
                id: user.id,
                email: user.email,
                role: profile.role,
                name: profile.first_name ? 
                    `${profile.first_name} ${profile.last_name}`.trim() : 
                    user.email,
                firstName: profile.first_name,
                lastName: profile.last_name,
                phone: profile.phone
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;