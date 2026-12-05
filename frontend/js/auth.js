class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    async init() {
        await this.checkSession();
        this.setupEventListeners();
    }

 async checkSession() {    try {
        // 1. Спрашиваем у Supabase, есть ли активная сессия
        const { data: { session }, error } = await window.supabaseClient.auth.getSession();

        if (error) throw error;

        // Если кто-то залогинен
        if (session) {
            // 2. Достаем профиль пользователя из таблицы profiles
            const { data: profile } = await window.supabaseClient
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

            if (profile) {
                this.currentUser = {
                    id: session.user.id,
                    email: session.user.email,
                    role: profile.role,
                    name: profile.first_name ? `${profile.first_name} ${profile.last_name}`.trim() : session.user.email,
                    firstName: profile.first_name,
                    lastName: profile.last_name,
                    phone: profile.phone
                };
                
                console.log('✅ ПОЛЬЗОВАТЕЛЬ ЗАГРУЖЕН:', this.currentUser);
                this.updateUI();
                
                if (window.mainApp) {
                    window.mainApp.updateCurrentUser(this.currentUser);
                    // ПРИНУДИТЕЛЬНАЯ ПЕРЕЗАГРУЗКА ГЛАВНОЙ СТРАНИЦЫ
                    if (window.location.pathname === '/' || window.location.pathname === '') {
                        window.mainApp.loadMainPage();
                    }
                }
            }
        } else {
            console.log('⏳ Пользователь не авторизован (гость)');
            this.currentUser = null;
            this.updateUI();
        }
    } catch (error) {
        console.error('Ошибка проверки сессии:', error);
    }
}

    getAuthHeaders() {
        const token = localStorage.getItem('window.supabaseClient.auth.token');
        if (token) {
            try {
                const parsed = JSON.parse(token);
                if (parsed.currentSession?.access_token) {
                    return {
                        'Authorization': `Bearer ${parsed.currentSession.access_token}`,
                        'Content-Type': 'application/json'
                    };
                }
            } catch (e) {}
        }
        return { 'Content-Type': 'application/json' };
    }

    setupEventListeners() {
        const loginBtn = document.getElementById('loginBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const submitAuthBtn = document.getElementById('submitAuthBtn');
        const loginPasswordInput = document.getElementById('loginPasswordInput');

        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showAuthModal());
        }
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => this.closeModal());
        }
        if (submitAuthBtn) {
            submitAuthBtn.addEventListener('click', () => this.handleLogin());
        }
        if (loginPasswordInput) {
            loginPasswordInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    showAuthModal() {
        const modal = document.getElementById('authModal');
        if (!modal) return;
        document.getElementById('loginEmailInput').value = '';
        document.getElementById('loginPasswordInput').value = '';
        
        const messageEl = document.getElementById('authMessage');
        messageEl.style.display = 'none';
        messageEl.className = 'message';
        
        modal.style.display = 'flex';
    }

    closeModal() {
        document.getElementById('authModal').style.display = 'none';
    }

        async handleLogin() {
        const email = document.getElementById('loginEmailInput').value.trim();
        const password = document.getElementById('loginPasswordInput').value.trim();
        const messageEl = document.getElementById('authMessage');

        if (!email || !password) {
            this.showMessage(messageEl, 'Заполните все поля', 'error');
            return;
        }

        try {
            // Вход через Supabase
            const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) {
                this.showMessage(messageEl, 'Неверный email или пароль', 'error');
                return;
            }

            // Получаем профиль пользователя
            const { data: profile } = await window.supabaseClient
                .from('profiles')
                .select('*')
                .eq('id', data.user.id)
                .single();

            if (profile) {
                this.currentUser = {
                    id: data.user.id,
                    email: data.user.email,
                    role: profile.role,
                    name: profile.first_name ? `${profile.first_name} ${profile.last_name}`.trim() : data.user.email,
                    firstName: profile.first_name,
                    lastName: profile.last_name,
                    phone: profile.phone
                };
                
                console.log('✅ ВОШЕЛ ПОЛЬЗОВАТЕЛЬ:', this.currentUser);
                this.showMessage(messageEl, 'Вход выполнен!', 'success');
                
                setTimeout(() => {
                    this.closeModal();
                    this.updateUI();
                    if (window.mainApp) {
                        window.mainApp.updateCurrentUser(this.currentUser);
                        window.mainApp.loadMainPage();
                    }
                    window.location.reload(); // Обновляем страницу
                }, 1000);
            } else {
                this.showMessage(messageEl, 'Профиль не найден', 'error');
            }
        } catch (error) {
            console.error('Ошибка входа:', error);
            this.showMessage(messageEl, 'Ошибка соединения', 'error');
        }
    }

    async logout() {
        try {
            await fetch('/api/auth/logout', { method: 'POST' });
        } catch (error) {
            console.error('Ошибка при выходе:', error);
        }
        
        localStorage.removeItem('window.supabaseClient.auth.token');
        this.currentUser = null;
        
        if (window.mainApp) {
            window.mainApp.updateCurrentUser(null);
            window.mainApp.loadMainPage();
        }
        
        this.updateUI();
    }

    updateUI() {
        const userInfo = document.getElementById('userInfo');
        const userEmail = document.getElementById('userEmail');
        const userRole = document.getElementById('userRole');
        const loginBtn = document.getElementById('loginBtn');
        const logoutBtn = document.getElementById('logoutBtn');

        if (this.currentUser) {
            if (userInfo) userInfo.style.display = 'flex';
            if (userEmail) userEmail.textContent = this.currentUser.email;
            if (userRole) {
                userRole.textContent = this.currentUser.role === 'admin' ? 'АДМИН' : 'РИЭЛТОР';
                userRole.style.background = this.currentUser.role === 'admin' ? 
                    'linear-gradient(135deg, #dc3545, #ff6b6b)' : 
                    'linear-gradient(135deg, #ff9800, #ffb300)';
            }
            if (loginBtn) loginBtn.style.display = 'none';
            if (logoutBtn) logoutBtn.style.display = 'flex';
        } else {
            if (userInfo) userInfo.style.display = 'none';
            if (loginBtn) loginBtn.style.display = 'flex';
            if (logoutBtn) logoutBtn.style.display = 'none';
        }
    }

    showMessage(element, text, type) {
        element.textContent = text;
        element.className = `message ${type}`;
        element.style.display = 'block';
    }
}

window.authManager = new AuthManager();