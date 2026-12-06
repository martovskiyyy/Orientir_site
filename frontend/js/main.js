// main.js - ПОЛНАЯ ВЕРСИЯ

const MainApp = {
    currentUser: null,
    newProperty: {
        property_type: null,
        address: '',
        coordinates: null,
        cadastral_number: '',
        area: null,
        kitchen_area: null,
        ceiling_height: null,
        window_material: '',
        floor: null,
        total_floors: null,
        price: null,
        discount_price: null,
        discount_percent: 0,
        rooms: null,
        year_built: null,
        repair: '',
        wall_material: '',
        heating: '',
        elevator: [],
        description: '',
        photos: [],
        phone: '',
        status: 'active'
    },
    
    // ===== МЕТОДЫ ДЛЯ ПК СЛАЙДЕРА =====
currentSlidePC: 0,
totalSlidesPC: 0,
    // Функция для сжатия изображений перед загрузкой
    async compressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    // Максимальная ширина/высота 1920px
                    const MAX_SIZE = 1920;
                    if (width > height && width > MAX_SIZE) {
                        height *= MAX_SIZE / width;
                        width = MAX_SIZE;
                    } else if (height > MAX_SIZE) {
                        width *= MAX_SIZE / height;
                        height = MAX_SIZE;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    
                    // Рисуем с высоким качеством
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, width, height);

                    // Сжимаем в JPEG с качеством 0.8 (80%)
                    canvas.toBlob((blob) => {
                        // Создаем новый файл из сжатого блоба
                        const newFile = new File([blob], file.name, {
                            type: 'image/jpeg',
                            lastModified: Date.now()
                        });
                        resolve(newFile);
                    }, 'image/jpeg', 0.8);
                };
                img.onerror = (error) => reject(error);
            };
            reader.onerror = (error) => reject(error);
        });
    },
    // --- ЛОГИКА СЛАЙДЕРА ДЛЯ ПК ---
    prevSlidePC() {
        if (!this.propertyPhotos || this.propertyPhotos.length <= 1) return;
        // Если на первом фото, перекидываем на последнее
        if (this.currentDetailSlide <= 0) {
            this.currentDetailSlide = this.propertyPhotos.length - 1;
        } else {
            this.currentDetailSlide--;
        }
        this.updateSlidePC();
    },

    nextSlidePC() {
        if (!this.propertyPhotos || this.propertyPhotos.length <= 1) return;
        // Если на последнем фото, перекидываем на первое
        if (this.currentDetailSlide >= this.propertyPhotos.length - 1) {
            this.currentDetailSlide = 0;
        } else {
            this.currentDetailSlide++;
        }
        this.updateSlidePC();
    },

    goToDetailSlidePC(index) {
        if (!this.propertyPhotos || this.propertyPhotos.length <= 1) return;
        this.currentDetailSlide = index;
        this.updateSlidePC();
    },

    updateSlidePC() {
        // Находим все слайды и точки
        const slides = document.querySelectorAll('.detail-slide-pc');
        const dots = document.querySelectorAll('.detail-slider-dots-pc .detail-slider-dot');
        const counter = document.querySelector('.detail-slider-count-pc');

        if (slides.length === 0) return;

        // Скрываем все, показываем только текущий
        slides.forEach((slide, index) => {
            if (index === this.currentDetailSlide) {
                slide.classList.add('active');
                slide.style.opacity = '1';
                slide.style.zIndex = '2';
            } else {
                slide.classList.remove('active');
                slide.style.opacity = '0';
                slide.style.zIndex = '1';
            }
        });

        // Обновляем точки
        dots.forEach((dot, index) => {
            if (index === this.currentDetailSlide) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        // Обновляем счетчик (например, 2 / 5)
        if (counter) {
            counter.textContent = `${this.currentDetailSlide + 1} / ${this.propertyPhotos.length}`;
        }
    },


   

    currentDraftId: null,
    currentEditId: null,
    sliderItems: [],
    currentSlide: 0,
    itemsPerSlide: 3,
    currentDetailSlide: 0,
    currentPhotoIndex: 0,

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    init() {
        console.log('MainApp инициализация...');
        
        const checkUser = setInterval(() => {
            if (window.authManager && window.authManager.currentUser) {
                this.currentUser = window.authManager.currentUser;
                console.log('✅ Пользователь загружен в MainApp:', this.currentUser);
                clearInterval(checkUser);
                this.loadMainPage();
            }
        }, 100);

        setTimeout(() => {
            clearInterval(checkUser);
            if (!this.currentUser) {
                console.log('⏳ Пользователь не найден, загружаем главную без пользователя');
                this.loadMainPage();
            }
        }, 2000);
        
        this.setupEventListeners();
        this.setupGlobalEventListeners();
        this.setupMobileSearch();
        this.checkMobileLayout();
    },
    // Добавьте эти методы в объект MainApp (рядом с другими вспомогательными методами)

getWindowMaterialText(material) {
    if (!material) return 'Не указано';
    const materials = {
        'plastic': 'Пластиковые',
        'wood': 'Деревянные',
        'aluminum': 'Алюминиевые',
        '': 'Не указано'
    };
    return materials[material] || material;
},

getElevatorText(elevator) {
    if (!elevator) return 'Нет';
    if (Array.isArray(elevator)) {
        if (elevator.includes('passenger')) return 'Пассажирский';
        if (elevator.includes('cargo')) return 'Грузовой';
        if (elevator.includes('none')) return 'Нет';
        return elevator.join(', ');
    }
    if (typeof elevator === 'string') {
        if (elevator === 'passenger') return 'Пассажирский';
        if (elevator === 'cargo') return 'Грузовой';
        if (elevator === 'none') return 'Нет';
        return elevator;
    }
    return 'Нет';
},

getWallMaterialText(material) {
    if (!material) return 'Не указано';
    const materials = {
        'brick': 'Кирпич',
        'panel': 'Панель',
        'monolith': 'Монолит',
        'wood': 'Дерево',
        'block': 'Блоки',
        '': 'Не указано'
    };
    return materials[material] || material;
},

getHeatingText(heating) {
    if (!heating) return 'Не указано';
    const heatings = {
        'central': 'Центральное',
        'gas': 'Газовое',
        'electric': 'Электрическое',
        'wood': 'Печное',
        '': 'Не указано'
    };
    return heatings[heating] || heating;
},

getRepairText(repair) {
    if (!repair) return 'Не указано';
    const repairs = {
        'cosmetic': 'Косметический',
        'euro': 'Евроремонт',
        'none': 'Без ремонта',
        '': 'Не указано'
    };
    return repairs[repair] || repair;
},

getFloorDisplayText(floor, totalFloors) {
    if (!floor) return 'Не указано';
    if (totalFloors) {
        return `${floor} из ${totalFloors} этажей`;
    }
    return `${floor} этаж`;
},

getRoomsText(rooms) {
    if (!rooms) return 'Не указано';
    if (rooms === 'studio') return 'Студия';
    if (rooms === '1') return '1 комната';
    if (rooms === '2') return '2 комнаты';
    if (rooms === '3') return '3 комнаты';
    if (rooms === '4') return '4 комнаты';
    if (rooms === '5') return '5 и более';
    return rooms;
},
    updateCurrentUser(user) {
        this.currentUser = user;
        console.log('🔄 Пользователь обновлен в MainApp:', this.currentUser);
        
        if (window.location.pathname === '/' || window.location.pathname === '') {
            this.loadMainPage();
        }
    },

    setupEventListeners() {
        document.getElementById('navMain')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.loadMainPage();
        });
        document.getElementById('navSearch')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.loadSearchPage();
        });
        document.getElementById('navServices')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showServicesTab();
        });
        document.getElementById('navContacts')?.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
        });
        
        document.getElementById('footerMain')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.loadMainPage();
            window.scrollTo(0, 0);
        });
        document.getElementById('footerSearch')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.loadSearchPage();
            window.scrollTo(0, 0);
        });
        document.getElementById('footerServices')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.showServicesTab();
            window.scrollTo(0, 0);
        });
        document.getElementById('footerContacts')?.addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth' });
        });
        
        document.getElementById('logoTitle')?.addEventListener('click', () => this.loadMainPage());
        
        window.addEventListener('resize', () => {
            this.calculateItemsPerSlide();
            this.updateSliderPosition();
            this.updateSliderButtonsVisibility();
        });
    },

    setupGlobalEventListeners() {
        window.addEventListener('scroll', () => {
            this.handleStickyOnScroll();
        });
        
        window.addEventListener('resize', () => {
            this.handleResize();
            this.checkMobileLayout();
        });
    },

    handleStickyOnScroll() {
        const rightColumn = document.querySelector('.property-detail-right');
        if (!rightColumn) return;
        
        if (window.scrollY > 200) {
            rightColumn.classList.add('sticky-shadow');
        } else {
            rightColumn.classList.remove('sticky-shadow');
        }
    },
    injectMobileDetailHeader(propertyId, property) {
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) return;

    // Удаляем старую шапку если есть
    const oldHeader = document.querySelector('.mobile-detail-header');
    if (oldHeader) oldHeader.remove();

    // Сохраняем ID для шаринга
    this.currentPropertyId = propertyId;

    // Создаем шапку ТОЛЬКО с кнопками
    const headerHtml = `
        <div class="mobile-detail-header">
            <button class="mobile-detail-header-btn" id="mobileBackBtn">
                <i class="fas fa-arrow-left"></i>
            </button>
            <button class="mobile-detail-header-btn" id="mobileShareBtn">
                <i class="fas fa-share-alt"></i>
            </button>
        </div>
    `;

    // Вставляем шапку в начало body
    document.body.insertAdjacentHTML('afterbegin', headerHtml);

    // Обработчик кнопки "Назад"
    document.getElementById('mobileBackBtn')?.addEventListener('click', () => {
        this.loadMainPage();
        this.removeMobileDetailElements();
    });

    // Обработчик кнопки "Поделиться"
    document.getElementById('mobileShareBtn')?.addEventListener('click', () => {
        this.shareProperty();
    });

    console.log('✅ Мобильная шапка добавлена');
},
    handleResize() {
        this.calculateItemsPerSlide();
        this.updateSliderPosition();
        this.updateSliderButtonsVisibility();
    },

    checkMobileLayout() {
        const isMobile = window.innerWidth <= 768;
        const navbar = document.querySelector('.navbar');
        const footer = document.querySelector('.footer');
        const mobileHeader = document.getElementById('mobileHeader');
        const mobileSearch = document.getElementById('mobileSearchContainer');
        
        if (isMobile) {
            if (navbar) navbar.style.display = 'none';
            if (footer) footer.style.display = 'none';
            if (mobileHeader) mobileHeader.style.display = 'flex';
            if (mobileSearch) mobileSearch.style.display = 'block';
        } else {
            if (navbar) navbar.style.display = 'flex';
            if (footer) footer.style.display = 'block';
            if (mobileHeader) mobileHeader.style.display = 'none';
            if (mobileSearch) mobileSearch.style.display = 'none';
            this.removeMobileDetailElements();
        }
    },
// main.js - заменить методы шаринга

        async shareProperty() {
        const propertyId = this.currentPropertyId; 
        
        // Формируем красивую ссылку: https://orientir48.ru/p/35
        const shareUrl = `${window.location.origin}/p/${propertyId}`;
        const shareTitle = document.title || 'ОРИЕНТИР';

        if (navigator.share) {
            try {
                await navigator.share({ title: shareTitle, url: shareUrl });
            } catch (err) {}
        } else {
            try {
                await navigator.clipboard.writeText(shareUrl);
                this.showNotification('Ссылка скопирована в буфер обмена!', 'success');
            } catch (err) {
                alert('Не удалось скопировать ссылку. Вот она: ' + shareUrl);
            }
        }
    },
initMobileSliderButtons() {
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) return;
    
    const prevBtn = document.querySelector('.detail-slider-prev');
    const nextBtn = document.querySelector('.detail-slider-next');
    const sliderContainer = document.querySelector('.detail-slider-container-large');
    
    if (!prevBtn || !nextBtn || !sliderContainer) return;
    
    // Убираем старые обработчики, если есть
    const newPrevBtn = prevBtn.cloneNode(true);
    const newNextBtn = nextBtn.cloneNode(true);
    prevBtn.parentNode.replaceChild(newPrevBtn, prevBtn);
    nextBtn.parentNode.replaceChild(newNextBtn, nextBtn);
    
    // Добавляем новые обработчики
    newPrevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slideWidth = sliderContainer.clientWidth;
        const newScrollLeft = sliderContainer.scrollLeft - slideWidth;
        sliderContainer.scrollTo({
            left: newScrollLeft,
            behavior: 'smooth'
        });
        setTimeout(() => this.updatePhotoCounter(), 200);
    });
    
    newNextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slideWidth = sliderContainer.clientWidth;
        const newScrollLeft = sliderContainer.scrollLeft + slideWidth;
        sliderContainer.scrollTo({
            left: newScrollLeft,
            behavior: 'smooth'
        });
        setTimeout(() => this.updatePhotoCounter(), 200);
    });
},
// Добавьте этот метод в объект MainApp
initRouting() {    // Обработка ссылок на объявления (и новых /p/35, и старых /property/35)
    const path = window.location.pathname;
    
    // Ищем совпадение либо с /p/123, либо с /property/123
    const matchNew = path.match(/^\/p\/(\d+)$/);
    const matchOld = path.match(/^\/property\/(\d+)$/);
    
    const propertyId = matchNew ? parseInt(matchNew[1]) : (matchOld ? parseInt(matchOld[1]) : null);

    if (propertyId) {
        // Если ссылка ведет на объявление, ждем загрузки пользователя и показываем его
        const checkUserAndShow = setInterval(() => {
            // Ждем, пока authManager инициализируется
            if (window.authManager && window.authManager.currentUser !== undefined) {
                clearInterval(checkUserAndShow);
                this.showPropertyDetail(propertyId);
                
                // Обновляем URL на красивый формат /p/35, чтобы в адресной строке было красиво
                // (если человек зашел по старой ссылке /property/35)
                window.history.replaceState({}, '', `/p/${propertyId}`);
            }
        }, 100);
        
        // Запасной вариант: если через 2 секунды пользователь так и не загрузился
        setTimeout(() => {
            clearInterval(checkUserAndShow);
            if (!this.currentUser) {
                this.showPropertyDetail(propertyId);
                window.history.replaceState({}, '', `/p/${propertyId}`);
            }
        }, 2000);
        
    } else {
        // Обычная загрузка главной страницы (если нет ссылки на объявление)
        this.loadMainPage();
    }},

// Обновите метод init, чтобы вызывать initRouting
init() {
    console.log('MainApp инициализация...');
    
    const checkUser = setInterval(() => {
        if (window.authManager && window.authManager.currentUser) {
            this.currentUser = window.authManager.currentUser;
            console.log('✅ Пользователь загружен в MainApp:', this.currentUser);
            clearInterval(checkUser);
            // Запускаем маршрутизацию после загрузки пользователя
            this.initRouting();
        }
    }, 100);

    setTimeout(() => {
        clearInterval(checkUser);
        if (!this.currentUser) {
            console.log('⏳ Пользователь не найден, загружаем главную без пользователя');
            // Запускаем маршрутизацию, если пользователь не загрузился
            this.initRouting();
        }
    }, 2000);
    
    this.setupEventListeners();
    this.setupGlobalEventListeners();
    this.setupMobileSearch();
    this.checkMobileLayout();
},
// Удаляем старые методы шаринга (они больше не нужны)
// shareViaWhatsApp, shareViaTelegram, shareViaViber, copyShareLink - можно удалить
    loadMainPage() {
    
    // Очищаем мобильный поиск
    const mobileSearchInput = document.getElementById('mobileSearchInput');
    if (mobileSearchInput) mobileSearchInput.value = '';
    
    // Убираем фиксацию поиска
    const mobileSearchContainer = document.getElementById('mobileSearchContainer');
    if (mobileSearchContainer) {
        mobileSearchContainer.style.position = 'relative';
    }
    
    this.removeMobileDetailElements();
    // ... (остальной код метода без изменений)
        console.log('loadMainPage, пользователь:', this.currentUser);
        
        const isAdmin = this.currentUser?.role === 'admin';
        const isRealtor = this.currentUser?.role === 'realtor';
        
        const adminPanelHtml = isAdmin ? this.getAdminPanelHTML() : '';
        const realtorPanelHtml = isRealtor ? this.getRealtorPanelHTML() : '';

        const html = `
            <section class="hero-section">
                <h1 class="hero-title">Ваша недвижимость в Липецкой области - здесь</h1>
                <p class="hero-subtitle">Кадастровые услуги и продажа недвижимости от профессиональных риэлторов. Быстро, надежно, выгодно.</p>
                <div class="hero-actions">
                    <button class="btn-hero btn-primary" onclick="mainApp.loadSearchPage()">
                        <i class="fas fa-search"></i> Найти недвижимость
                    </button>
                </div>
            </section>

            <section class="section">
                <h2 class="section-title">Свежие объявления</h2>
                <div class="slider-wrapper" id="sliderWrapper">
                    <button class="slider-btn slider-btn-left" id="sliderLeftBtn" onclick="mainApp.slideEnhanced(-1)">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <div class="slider-track-enhanced" id="sliderTrack"></div>
                    <button class="slider-btn slider-btn-right" id="sliderRightBtn" onclick="mainApp.slideEnhanced(1)">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </section>

            ${adminPanelHtml}
            ${realtorPanelHtml}

           <section class="section" id="servicesSection">
    <h2 class="section-title">Кадастровые услуги</h2>
    <div style="display: flex; gap: 20px; flex-wrap: wrap;">
        <button class="btn-hero btn-primary btn-cadastral-large" onclick="mainApp.showCadastralRequest('survey')">
            <i class="fas fa-ruler-combined"></i> Провести межевание
        </button>
        <button class="btn-hero btn-primary btn-cadastral-large" onclick="mainApp.showCadastralRequest('tech_plan')">
            <i class="fas fa-file-contract"></i> Оформить технический план
        </button>
    </div>
</section>
        `;
        
        document.getElementById('app-content').innerHTML = html;
        
        if (isAdmin) {
            setTimeout(() => this.initAdminPanel(), 100);
        }
        
        this.loadPropertiesForSlider();
        this.updateActiveNavLink('main');
        
        document.body.style.overflowX = 'hidden';
        document.documentElement.style.overflowX = 'hidden';
    },
// ==================== КАДАСТРОВЫЕ ЗАЯВКИ ====================

// Показать форму заявки
// Показать форму заявки (улучшенный)
showCadastralRequest(serviceType) {
    console.log('📋 Показ формы:', serviceType);
    
    const serviceNames = {
        'survey': 'Межевание',
        'tech_plan': 'Технический план'
    };
    
    this.currentServiceType = serviceType;
    
    const modal = document.getElementById('cadastralModal');
    if (!modal) {
        console.error('❌ Модалка не найдена!');
        return;
    }
    
    // Обновляем название услуги
    const serviceNameEl = document.getElementById('modalServiceName');
    if (serviceNameEl) {
        serviceNameEl.textContent = serviceNames[serviceType] || serviceType;
    }
    
    // Очищаем все поля
    ['cadastralName', 'cadastralPhone', 'cadastralAddress', 'cadastralNumberService', 'cadastralInfo'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    
    // Скрываем сообщение
    const messageEl = document.getElementById('cadastralMessage');
    messageEl.style.display = 'none';
    messageEl.textContent = '';
    messageEl.className = '';
    
    // Восстанавливаем кнопку
    const submitBtn = document.getElementById('submitCadastralBtn');
    if (submitBtn) {
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> <span>Отправить заявку</span>';
        submitBtn.disabled = false;
    }
    
    // Показываем модалку
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden'; // Блокируем скролл фона
    
    // Анимация в зависимости от устройства
    const content = modal.querySelector('.modal-content');
    if (content) {
        content.style.animation = 'none';
        setTimeout(() => {
            if (window.innerWidth <= 768) {
                content.style.animation = 'modalSlideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            } else {
                content.style.animation = 'modalSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            }
        }, 10);
    }
    
    // Фокус на имя (с задержкой для мобилок)
    setTimeout(() => {
        const nameInput = document.getElementById('cadastralName');
        if (nameInput) {
            if (window.innerWidth <= 768) {
                // На мобилках не фокусируем, чтобы не открывать клавиатуру сразу
                nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
                nameInput.focus();
            }
        }
    }, 300);
},

// Закрыть модалку (улучшенный)
closeCadastralModal() {
    const modal = document.getElementById('cadastralModal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = ''; // Возвращаем скролл
    }
},

// Показать уведомление (улучшенный)
showNotification(message, type = 'info') {
    // Удаляем старые уведомления
    document.querySelectorAll('.notification-toast').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = `notification-toast notification-${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    else if (type === 'error') iconClass = 'fa-exclamation-circle';
    
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas ${iconClass}"></i>
        </div>
        <div class="notification-message">${message}</div>
    `;
    
    document.body.appendChild(notification);
    
    // Показываем с анимацией
    requestAnimationFrame(() => {
        notification.classList.add('show');
    });
    
    // Автоматически скрываем через 4 секунды
    const timeout = setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 400);
    }, 4000);
    
    // Клик по уведомлению закрывает его
    notification.addEventListener('click', () => {
        clearTimeout(timeout);
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 400);
    });
},

// Закрыть модальное окно
closeCadastralModal() {
    const modal = document.getElementById('cadastralRequestModal');
    if (modal) modal.remove();
},
async sendToTelegram(data) {
    try {
        let message = `НОВАЯ ЗАЯВКА НА КАДАСТРОВУЮ УСЛУГУ\n`;
        message += `━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `Услуга: ${data.serviceName}\n`;
        message += `Клиент: ${data.name}\n`;
        message += `Телефон: ${data.phoneFormatted || data.phone}\n`;
        message += `Адрес: ${data.address}\n`;
        
        if (data.cadastralNumber && data.cadastralNumber !== '48:14:0000000:00') {
            message += `Кадастровый номер: ${data.cadastralNumber}\n`;
        }
        
        if (data.info) {
            message += `\nДополнительно: ${data.info}\n`;
        }
        
        message += `━━━━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `Время: ${new Date().toLocaleString('ru-RU')}`;
        
        // Отправляем в группу
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        const result = await response.json();
        console.log('Telegram ответ (группа):', result);
        
        // Отправляем лично админу
        await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: YOUR_PERSONAL_ID,
                text: message,
                parse_mode: 'HTML'
            })
        });
        
        return result.ok;
        
    } catch (error) {
        console.error('Ошибка отправки в Telegram:', error);
        return false;
    }
},
// Отправить заявку
// Отправить заявку

async submitCadastralRequest() {
    console.log('📤 submitCadastralRequest вызван');
    
    // Пробуем получить поля из разных возможных модальных окон
    let nameInput = document.getElementById('cadastralName');
    let phoneInput = document.getElementById('cadastralPhone');
    let addressInput = document.getElementById('cadastralAddress');
    let cadastralInput = document.getElementById('cadastralNumberService');
    let commentInput = document.getElementById('cadastralInfo');
    let messageElement = document.getElementById('cadastralMessage');
    
    // Если не нашли поля -可能是 другая форма (из showCadastralRequest)
    if (!nameInput) {
        nameInput = document.getElementById('requestName');
        phoneInput = document.getElementById('requestPhone');
        addressInput = document.getElementById('requestAddress');
        cadastralInput = document.getElementById('requestCadastral');
        commentInput = document.getElementById('requestComment');
        messageElement = document.getElementById('cadastralMessage') || document.querySelector('#cadastralRequestModal .message');
    }
    
    // Если всё равно нет полей - выводим ошибку
    if (!nameInput || !phoneInput) {
        console.error('❌ Поля формы не найдены!');
        this.showNotification('Ошибка: форма не найдена', 'error');
        return;
    }
    
    const name = nameInput.value.trim();
    const phone = phoneInput.value.trim();
    const address = addressInput?.value.trim() || '';
    const cadastralNumber = cadastralInput?.value.trim() || '';
    const comment = commentInput?.value.trim() || '';
    
    console.log('📤 Данные формы:', { name, phone, address, cadastralNumber, comment });
    
    if (!name) {
        this.showNotification('Введите ваше имя', 'error');
        return;
    }
    
    if (!phone) {
        this.showNotification('Введите номер телефона', 'error');
        return;
    }
    
    // Обработка телефона
    let phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length === 10) {
        phoneDigits = '7' + phoneDigits;
    }
    if (phoneDigits.length !== 11 || !phoneDigits.startsWith('7')) {
        this.showNotification('Введите корректный номер телефона (10 цифр)', 'error');
        return;
    }
    
    const submitBtn = document.getElementById('submitRequestBtn') || document.querySelector('#cadastralRequestModal .btn-modal-primary, #cadastralModal .btn-modal-primary');
    let originalText = '';
    if (submitBtn) {
        originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="loading-spinner"></span> Отправка...';
        submitBtn.disabled = true;
    }
    
        try {
        // 1. Сохраняем заявку в базу данных Supabase (чтобы не потерялась)
        const { error: dbError } = await window.supabaseClient
            .from('leads')
            .insert([{ 
                service_type: this.currentServiceType || (this.currentCadastralService === 'surveying' ? 'survey' : 'tech_plan'),
                name: name, 
                phone: phoneDigits, 
                cadastral_number: cadastralNumber || '', 
                address: address || '', 
                comment: comment || '' 
            }]);

        if (dbError) {
            console.error('❌ Ошибка сохранения в БД:', dbError);
            this.showNotification('Ошибка при отправке. Попробуйте позже.', 'error');
            return;
        }

        // 2. Вызываем Edge-функцию для отправки в Telegram
        await window.supabaseClient.functions.invoke('send-telegram', {
            body: {
                name: name,
                phone: phoneDigits,
                service_type: this.currentServiceType === 'survey' ? 'Межевание' : 'Технический план',
                address: address,
                comment: comment
            }
        });

        // 3. Показываем сообщение об успехе и очищаем поля
        this.showNotification('Заявка отправлена! С вами свяжутся', 'success');
        
        if (nameInput) nameInput.value = '';
        if (phoneInput) phoneInput.value = '';
        if (addressInput) addressInput.value = '';
        if (cadastralInput) cadastralInput.value = '';
        if (commentInput) commentInput.value = '';
        
        // Закрываем модальное окно
        setTimeout(() => {
            this.closeCadastralModal();
        }, 1500);

    } catch (error) {
        console.error('❌ Ошибка:', error);
        this.showNotification('Ошибка сети. Попробуйте позже.', 'error');
    } finally {
    }
},
closeCadastralModal() {
    const modal = document.getElementById('cadastralModal');
    if (modal) modal.remove();
    
    const modal2 = document.getElementById('cadastralRequestModal');
    if (modal2) modal2.remove();
},
// Показать модальное окно кадастровой заявки
showCadastralModal(serviceType) {
    console.log('📋 showCadastralModal:', serviceType);
    
    this.currentCadastralService = serviceType;
    const serviceName = serviceType === 'surveying' ? 'Межевание' : 'Технический план';
    
    const modalHtml = `
        <div class="modal" id="cadastralModal" style="display: flex;">
            <div class="modal-content">
                <div class="modal-header">
                    <span>Заявка на ${serviceName}</span>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="form-label">Ваше имя <span class="required">*</span></label>
                        <input type="text" class="form-input" id="cadastralName" placeholder="Иван Иванов">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Номер телефона <span class="required">*</span></label>
                        <input type="tel" class="form-input" id="cadastralPhone" placeholder="+7 (900) 123-45-67">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Адрес объекта <span class="required">*</span></label>
                        <input type="text" class="form-input" id="cadastralAddress" placeholder="г. Елец, ул. Коммунаров 111">
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Кадастровый номер (если есть)</label>
                        <input type="text" class="form-input" id="cadastralNumberService" placeholder="48:14:0000000:00">
                        <div class="form-hint">Формат: XX:XX:XXXXXXX:XX</div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">Дополнительная информация</label>
                        <textarea class="form-textarea" id="cadastralInfo" placeholder="Опишите, что нужно сделать..."></textarea>
                    </div>
                    
                    <div id="cadastralMessage" class="message" style="display: none;"></div>
                    
                    <div class="modal-buttons">
                        <button class="btn-modal-primary" onclick="mainApp.submitCadastralRequest()">Отправить заявку</button>
                        <button class="btn-modal-secondary" onclick="mainApp.closeCadastralModal()">Отмена</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Удаляем старую модалку если есть
    const oldModal = document.getElementById('cadastralModal');
    if (oldModal) oldModal.remove();
    
    document.body.insertAdjacentHTML('beforeend', modalHtml);
},
    getRealtorPanelHTML() {
        return `
            <section class="section realtor-panel" id="realtorPanel" style="display: block; background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%); border: 2px solid #ffb300;">
                <div class="panel-header">
                    <div class="panel-icon"><i class="fas fa-user-tie"></i></div>
                    <h2 class="panel-title">Панель управления риэлтора</h2>
                </div>
                <p style="margin-bottom: 25px; color: #5d4037; line-height: 1.6;">
                    <i class="fas fa-check-circle" style="color: #4caf50;"></i> Вы авторизованы как <strong>риэлтор</strong>. Добавляйте и управляйте своими объявлениями.
                </p>
                <div style="display: flex; gap: 15px; flex-wrap: wrap;">
                    <button class="btn-modal-primary" onclick="mainApp.showStep1()" style="background: #ff9800; color: white; padding: 12px 24px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer;">
                        <i class="fas fa-plus"></i> Новое объявление
                    </button>
                    <button class="btn-modal-primary" onclick="mainApp.loadMyProperties()" style="background: #6c757d; color: white; padding: 12px 24px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer;">
                        <i class="fas fa-list"></i> Мои объявления
                    </button>
                    <button class="btn-modal-primary" onclick="mainApp.loadMyDrafts()" style="background: #28a745; color: white; padding: 12px 24px; border-radius: 8px; font-weight: 600; border: none; cursor: pointer;">
                        <i class="fas fa-file-alt"></i> Черновики
                    </button>
                </div>
            </section>
        `;
    },

    getAdminPanelHTML() {
        return `
            <section class="section" id="adminPanel" style="display: block; background: linear-gradient(135deg, #1a2634 0%, #2c3e50 100%); color: white; border: 2px solid #ff9800;">
                <div class="panel-header">
                    <div class="panel-icon" style="background: #ff9800;"><i class="fas fa-crown"></i></div>
                    <h2 class="panel-title" style="color: white;">Панель администратора</h2>
                </div>
                
                <p style="margin-bottom: 25px; color: #a0aec0; line-height: 1.6;">
                    <i class="fas fa-check-circle" style="color: #4caf50;"></i> Вы авторизованы как <strong style="color: #ff9800;">администратор</strong>. У вас полный доступ к управлению системой.
                </p>
                
                <div style="margin-bottom: 30px;">
                    <h3 style="color: #ff9800; margin-bottom: 20px; font-size: 20px;">
                        <i class="fas fa-user-plus"></i> Создать риелтора
                    </h3>
                    <form id="adminCreateRealtorForm" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin-top: 20px; background: rgba(255,255,255,0.1); padding: 25px; border-radius: 12px;">
                        <input type="text" id="adminFirstName" placeholder="Имя *" required style="background: white; color: #1a202c; padding: 12px; border-radius: 8px; border: 2px solid #e2e8f0; font-size: 14px;">
                        <input type="text" id="adminLastName" placeholder="Фамилия *" required style="background: white; color: #1a202c; padding: 12px; border-radius: 8px; border: 2px solid #e2e8f0; font-size: 14px;">
                        <input type="email" id="adminEmail" placeholder="Email *" required style="background: white; color: #1a202c; padding: 12px; border-radius: 8px; border: 2px solid #e2e8f0; font-size: 14px;">
                        <input type="password" id="adminPassword" placeholder="Пароль *" required style="background: white; color: #1a202c; padding: 12px; border-radius: 8px; border: 2px solid #e2e8f0; font-size: 14px;">
                        <input type="text" id="adminPhone" placeholder="Телефон (необязательно)" style="background: white; color: #1a202c; padding: 12px; border-radius: 8px; border: 2px solid #e2e8f0; font-size: 14px;">
                        <button type="submit" class="btn-modal-primary" style="background: #ff9800; color: #1a2634; font-weight: 700; padding: 12px 24px; border-radius: 8px; border: none; cursor: pointer; grid-column: span 2; font-size: 16px;">
                            <i class="fas fa-plus-circle"></i> Создать риелтора
                        </button>
                    </form>
                </div>
                
                <div style="margin-top: 30px;">
                    <h3 style="color: #ff9800; margin-bottom: 20px; font-size: 20px;">
                        <i class="fas fa-users"></i> Список риелторов
                    </h3>
                    <div id="realtorsTableContainer" style="background: rgba(255,255,255,0.1); border-radius: 12px; padding: 10px; max-height: 400px; overflow-y: auto;">
                        Загрузка...
                    </div>
                </div>
                
                <hr style="border: none; height: 2px; background: linear-gradient(90deg, transparent, #ff9800, transparent); margin: 30px 0;">
                
                <div style="margin-top: 30px;">
                    <h3 style="color: #ff9800; margin-bottom: 20px; font-size: 20px;">
                        <i class="fas fa-chart-pie"></i> Статистика
                    </h3>
                    <div id="adminStats" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 20px;">
                        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 12px; text-align: center;">
                            <div style="font-size: 32px; font-weight: 800; color: #ff9800;" id="statRealtors">0</div>
                            <div style="color: rgba(255,255,255,0.8);">Риелторов</div>
                        </div>
                        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 12px; text-align: center;">
                            <div style="font-size: 32px; font-weight: 800; color: #ff9800;" id="statActive">0</div>
                            <div style="color: rgba(255,255,255,0.8);">Активных</div>
                        </div>
                        <div style="background: rgba(255,255,255,0.1); padding: 20px; border-radius: 12px; text-align: center;">
                            <div style="font-size: 32px; font-weight: 800; color: #ff9800;" id="statDrafts">0</div>
                            <div style="color: rgba(255,255,255,0.8);">Черновиков</div>
                        </div>
                    </div>
                </div>
            </section>
        `;
    },

    updateActiveNavLink(tabId) {
        document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
        const map = { main: 'navMain', search: 'navSearch', services: 'navServices', contacts: 'navContacts' };
        const activeLink = document.getElementById(map[tabId]);
        if (activeLink) activeLink.classList.add('active');
    },

    showServicesTab() {
        this.loadMainPage();
        setTimeout(() => document.getElementById('servicesSection')?.scrollIntoView({ behavior: 'smooth' }), 100);
    },

    async initAdminPanel() {
        const form = document.getElementById('adminCreateRealtorForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createRealtor();
            });
        }
        await this.loadRealtorsList();
        await this.loadAdminStats();
    },

    async createRealtor() {
        const firstName = document.getElementById('adminFirstName')?.value;
        const lastName = document.getElementById('adminLastName')?.value;
        const email = document.getElementById('adminEmail')?.value;
        const password = document.getElementById('adminPassword')?.value;
        const phone = document.getElementById('adminPhone')?.value;

        if (!firstName || !lastName || !email || !password) {
            alert('Заполните все обязательные поля');
            return;
        }

        try {
            const response = await fetch('/api/admin/realtors', {
                method: 'POST',
                headers: window.authManager?.getAuthHeaders() || {},
                body: JSON.stringify({ firstName, lastName, email, password, phone })
            });
            
            const result = await response.json();
            
            if (result.success) {
                alert(`✅ Риелтор создан!\nEmail: ${email}\nПароль: ${password}`);
                document.getElementById('adminCreateRealtorForm').reset();
                await this.loadRealtorsList();
                await this.loadAdminStats();
            } else {
                alert('❌ Ошибка: ' + result.error);
            }
        } catch (error) {
            alert('❌ Ошибка сети');
        }
    },

    async loadRealtorsList() {
        try {
            const response = await fetch('/api/admin/realtors', {
                headers: window.authManager?.getAuthHeaders() || {}
            });
            const result = await response.json();
            
            const container = document.getElementById('realtorsTableContainer');
            if (!container) return;
            
            if (result.success) {
                const realtors = result.data || [];
                
                if (realtors.length === 0) {
                    container.innerHTML = '<p style="color: white; text-align: center; padding: 20px;">Нет риелторов</p>';
                    return;
                }

                let html = '<table class="admin-table" style="width: 100%; color: white;"><tr><th>Email</th><th>Имя</th><th>Телефон</th><th>Действия</th></tr>';
                
                realtors.forEach(r => {
                    html += `<tr>
                        <td>${r.email}</td>
                        <td>${r.first_name || ''} ${r.last_name || ''}</td>
                        <td>${r.phone || '—'}</td>
                        <td>
                            <button class="btn-delete" onclick="mainApp.deleteRealtor('${r.id}')" style="background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                                Удалить
                            </button>
                        </td>
                    </tr>`;
                });
                html += '</table>';
                container.innerHTML = html;
            }
        } catch (error) {
            console.error('Ошибка загрузки риелторов:', error);
        }
    },

    async deleteRealtor(id) {
        if (!confirm('Удалить риелтора? Это действие нельзя отменить.')) return;
        
        try {
            const response = await fetch(`/api/admin/realtors/${id}`, {
                method: 'DELETE',
                headers: window.authManager?.getAuthHeaders() || {}
            });
            const result = await response.json();
            
            if (result.success) {
                alert('Риелтор удален');
                await this.loadRealtorsList();
                await this.loadAdminStats();
            } else {
                alert('Ошибка: ' + result.error);
            }
        } catch (error) {
            alert('Ошибка сети');
        }
    },

    async loadAdminStats() {
        try {
            const response = await fetch('/api/admin/stats', {
                headers: window.authManager?.getAuthHeaders() || {}
            });
            const result = await response.json();
            
            if (result.success) {
                document.getElementById('statRealtors').textContent = result.data.totalRealtors || 0;
                document.getElementById('statActive').textContent = result.data.totalActiveProperties || 0;
                document.getElementById('statDrafts').textContent = result.data.totalDrafts || 0;
            }
        } catch (error) {
            console.error('Ошибка загрузки статистики:', error);
        }
    },

    async loadPropertiesForSlider() {
        
                try {
            const sliderTrack = document.getElementById('sliderTrack');
            if (!sliderTrack) return;

            sliderTrack.innerHTML = '<div style="text-align: center; padding: 40px;">Загрузка...</div>';
            
            // --- НОВЫЙ КОД: Берем данные прямо из Supabase ---
            const { data: properties, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('status', 'active')
                .order('created_at', { ascending: false })
                .limit(20);
                
            if (error) throw error;
            // --------------------------------------------------

            if (!properties || properties.length === 0) {
                sliderTrack.innerHTML = '<div style="text-align: center; padding: 40px;">Пока нет объявлений</div>';
                this.sliderItems = [];
                this.updateSliderButtonsVisibility();
                return;
            }

            sliderTrack.innerHTML = '';
            this.sliderItems = [];

            properties.forEach(prop => {
                // Твой родной метод создания карточки
                const card = this.createPropertyCard(prop);
                sliderTrack.appendChild(card);
                this.sliderItems.push(card);
            });

            this.currentSlide = 0;
            this.calculateItemsPerSlide();
            this.updateSliderPosition();
            this.updateSliderButtonsVisibility();
            
        } catch (error) {
            console.error('Ошибка загрузки объявлений:', error);
            // Если что-то пойдет не так, выведем ошибку на экран, чтобы не было вечной загрузки
            const sliderTrack = document.getElementById('sliderTrack');
            if (sliderTrack) sliderTrack.innerHTML = '<div style="text-align: center; padding: 40px; color: red;">Ошибка загрузки</div>';
        }
    },

  

    createPropertyCard(property) {
        const card = document.createElement('div');
        card.className = 'property-card';
        card.dataset.propertyId = property.id;
        card.onclick = () => this.showPropertyDetail(property.id);

        const displayPrice = property.discount_price || property.price;
        const hasDiscount = property.discount_price && property.discount_price < property.price;
        
        let typeIcon = 'fa-home';
        if (property.property_type === 'apartment') typeIcon = 'fa-building';
        else if (property.property_type === 'house') typeIcon = 'fa-home';
        else if (property.property_type === 'land') typeIcon = 'fa-mountain';
        else if (property.property_type === 'ons') typeIcon = 'fa-industry';
        else if (property.property_type === 'dacha') typeIcon = 'fa-campground';
        else if (property.property_type === 'garage') typeIcon = 'fa-car';

        let imageHtml = '';
        if (property.photos && property.photos.length > 0) {
            const photosData = JSON.stringify(property.photos);
            let imgsHtml = '';
            property.photos.forEach((photo, idx) => {
                imgsHtml += `<img src="${photo}" class="${idx === 0 ? 'active' : ''}" style="width: 100%; height: 100%; object-fit: cover;">`;
            });
            
            imageHtml = `
                <div class="property-image-slider" data-photos='${photosData}'>
                    ${imgsHtml}
                    ${property.photos.length > 1 ? `
                        <div class="property-slider-buttons">
                            <button class="property-slider-btn property-slider-prev" onclick="event.stopPropagation(); mainApp.prevPropertyPhoto(this)"><i class="fas fa-chevron-left"></i></button>
                            <button class="property-slider-btn property-slider-next" onclick="event.stopPropagation(); mainApp.nextPropertyPhoto(this)"><i class="fas fa-chevron-right"></i></button>
                        </div>
                        <div class="property-slider-counter">1/${property.photos.length}</div>
                    ` : ''}
                </div>
            `;
        } else {
            imageHtml = `<i class="fas ${typeIcon} fa-3x"></i>`;
        }

        card.innerHTML = `
            <div class="property-image">
                ${imageHtml}
                <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 3px 8px; border-radius: 4px; font-size: 12px;">
                    ${this.getTypeText(property.property_type)}
                </div>
            </div>
            <div class="property-info">
                <div class="property-address">${property.address || 'Адрес не указан'}</div>
                <div class="property-details">
                    <span><i class="fas fa-expand-arrows-alt"></i> ${property.area || '?'} м²</span>
                </div>
                <div class="price-container">
                    ${hasDiscount ? `
                        <div class="price-with-discount">
                            <div class="original-price">${this.formatPrice(property.price)} ₽</div>
                            <div class="discount-price">${this.formatPrice(property.discount_price)}<span class="ruble-symbol">₽</span></div>
                            <div class="discount-percent">-${property.discount_percent}%</div>
                        </div>
                    ` : `
                        <div class="property-price">${this.formatPrice(displayPrice)}<span class="ruble-symbol">₽</span></div>
                    `}
                </div>
                <div class="property-actions">
                    <button class="btn-view" onclick="event.stopPropagation(); mainApp.showPropertyDetail(${property.id})">
                        <i class="fas fa-eye"></i> Подробнее
                    </button>
                </div>
            </div>
        `;
        return card;
    },

    prevPropertyPhoto(btn) {
        const container = btn.closest('.property-image-slider');
        if (!container) return;
        
        let photos;
        try {
            photos = JSON.parse(container.dataset.photos);
        } catch (e) {
            return;
        }
        
        if (!photos || photos.length === 0) return;
        
        let currentIndex = 0;
        const imgs = container.querySelectorAll('img');
        imgs.forEach((img, idx) => {
            if (img.classList.contains('active')) {
                currentIndex = idx;
                img.classList.remove('active');
            }
        });
        
        const newIndex = (currentIndex - 1 + photos.length) % photos.length;
        
        let targetImg = imgs[newIndex];
        if (!targetImg) {
            targetImg = document.createElement('img');
            targetImg.className = newIndex === 0 ? 'active' : '';
            container.appendChild(targetImg);
        }
        
        targetImg.src = photos[newIndex];
        targetImg.classList.add('active');
        
        const counter = container.querySelector('.property-slider-counter');
        if (counter) {
            counter.textContent = `${newIndex + 1}/${photos.length}`;
        }
    },

    nextPropertyPhoto(btn) {
        const container = btn.closest('.property-image-slider');
        if (!container) return;
        
        let photos;
        try {
            photos = JSON.parse(container.dataset.photos);
        } catch (e) {
            return;
        }
        
        if (!photos || photos.length === 0) return;
        
        let currentIndex = 0;
        const imgs = container.querySelectorAll('img');
        imgs.forEach((img, idx) => {
            if (img.classList.contains('active')) {
                currentIndex = idx;
                img.classList.remove('active');
            }
        });
        
        const newIndex = (currentIndex + 1) % photos.length;
        
        let targetImg = imgs[newIndex];
        if (!targetImg) {
            targetImg = document.createElement('img');
            targetImg.className = newIndex === 0 ? 'active' : '';
            container.appendChild(targetImg);
        }
        
        targetImg.src = photos[newIndex];
        targetImg.classList.add('active');
        
        const counter = container.querySelector('.property-slider-counter');
        if (counter) {
            counter.textContent = `${newIndex + 1}/${photos.length}`;
        }
    },
        async deleteAndNotify(id) {
        try {
            // 1. Сразу вызываем функцию удаления из базы
            await this.deleteProperty(id);
            
            // 2. Показываем зеленое уведомление
            this.showNotification('Объявление успешно удалено!', 'success');
            
            // 3. Обновляем список моих объявлений, чтобы карточка исчезла
            this.loadMyProperties();
            
        } catch (error) {
            console.error('Ошибка удаления:', error);
            this.showNotification('Не удалось удалить объявление', 'error');
        }
    },
                async loadMyProperties() {
        // Прокручиваем страницу в самый верх при открытии
                    window.scrollTo(0, 0); 

        try {
            
            if (!this.currentUser || !this.currentUser.id) {
                console.error('Пользователь не авторизован');
                return;
            }

            const { data: properties, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('realtor_id', this.currentUser.id)
                .order('created_at', { ascending: false });

            if (error) throw error;

            const container = document.getElementById('app-content');
            if (!container) return;

            if (!properties || properties.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px; margin-top: 100px;">У вас пока нет объявлений</div>';
                return;
            }

            // Рисуем красивый интерфейс
            container.innerHTML = `
                <div class="main-content" style="margin-top: 120px;">
                    <div class="section" style="background: transparent; box-shadow: none; padding: 0;">
                        
                        <!-- Заголовок -->
                        <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 30px;">
                            <div style="width: 50px; height: 50px; background: #ff9800; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                                <i class="fas fa-chart-line"></i>
                            </div>
                            <h2 style="font-size: 28px; font-weight: 800; margin: 0; color: #1a202c;">Мои объявления</h2>
                        </div>

                        <!-- Сетка карточек -->
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 30px;">
                            ${properties.map(prop => {
                                const hasDiscount = prop.discount_price && prop.discount_price < prop.price;
                                const displayPrice = hasDiscount ? prop.discount_price : prop.price;
                                const discountPercent = hasDiscount ? Math.round((1 - prop.discount_price / prop.price) * 100) : 0;
                                const imgUrl = prop.photos && prop.photos[0] ? prop.photos[0] : '/uplouds/logo.png';

                                let typeName = 'Недвижимость';
                                if (prop.property_type === 'house') typeName = 'Дом';
                                if (prop.property_type === 'apartment') typeName = 'Квартира';
                                if (prop.property_type === 'land') typeName = 'Земля';
                                if (prop.property_type === 'dacha') typeName = 'Дача';
                                if (prop.property_type === 'garage') typeName = 'Гараж';
                                if (prop.property_type === 'ons') typeName = 'ОНС';

                                return `
                                    <!-- Клик по всей карточке открывает подробности -->
                                    <div class="property-card" onclick="mainApp.showPropertyDetail(${prop.id})" style="cursor: pointer; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); display: flex; flex-direction: column;">
                                        
                                        <!-- Картинка и плашка -->
                                        <div style="position: relative; height: 220px; width: 100%;">
                                            <img src="${imgUrl}" alt="${prop.address}" style="width: 100%; height: 100%; object-fit: cover;">
                                            <div style="position: absolute; bottom: 10px; right: 10px; background: rgba(0,0,0,0.6); color: white; padding: 4px 10px; border-radius: 8px; font-size: 12px; font-weight: 600;">${typeName}</div>
                                        </div>

                                        <!-- Информация -->
                                        <div style="padding: 20px; flex: 1; display: flex; flex-direction: column;">
                                            <h3 style="font-size: 18px; font-weight: 700; margin: 0 0 10px 0; color: #1a202c;">${prop.address || 'Без адреса'}</h3>
                                            
                                            <div style="font-size: 14px; color: #718096; margin-bottom: 20px;">
                                                <i class="fas fa-vector-square" style="margin-right: 5px;"></i> ${prop.area || 0} м²
                                            </div>

                                            <div style="margin-top: auto;">
                                                ${hasDiscount ? `
                                                    <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 5px;">
                                                        <div style="font-size: 16px; color: #a0aec0; text-decoration: line-through;">${this.formatPrice(prop.price)} ₽</div>
                                                        <div style="background: #ff9800; color: white; padding: 2px 6px; border-radius: 4px; font-size: 12px; font-weight: 700;">-${discountPercent}%</div>
                                                    </div>
                                                ` : ''}
                                                <div style="font-size: 24px; font-weight: 800; color: #ff9800; margin-bottom: 15px;">${this.formatPrice(displayPrice)} ₽</div>
                                                
                                                <div style="height: 1px; background: #e2e8f0; margin-bottom: 15px;"></div>

                                                <div style="display: flex; gap: 10px;">
                                                    <!-- event.stopPropagation() не дает клику по кнопке открыть карточку -->
                                                    <button onclick="event.stopPropagation(); mainApp.showPropertyDetail(${prop.id})" style="flex: 1; background: #ff9800; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
                                                        <i class="fas fa-eye"></i> Подробнее
                                                    </button>
                                                    <button onclick="event.stopPropagation(); mainApp.deleteAndNotify(${prop.id})" style="flex: 1; background: #dc3545; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;">
    <i class="fas fa-trash"></i> Удалить
</button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>

                        <button class="btn-modal-secondary" style="margin-top: 30px; width: 200px; padding: 12px; border-radius: 8px; font-weight: 600; cursor: pointer;" onclick="mainApp.loadMainPage()">
                            <i class="fas fa-arrow-left" style="margin-right: 8px;"></i> Назад
                        </button>
                    </div>
                </div>
            `;

        } catch (error) {
            console.error('Ошибка загрузки моих объявлений:', error);
            document.getElementById('app-content').innerHTML = '<div style="text-align: center; padding: 40px; color: red;">Ошибка загрузки данных</div>';
        }
    },

            async loadMyDrafts() {
                window.scrollTo(0, 0); 
        try {
            
            if (!this.currentUser || !this.currentUser.id) {
                console.error('Пользователь не авторизован');
                return;
            }

            const { data: drafts, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('realtor_id', this.currentUser.id)
                .eq('status', 'draft')
                .order('created_at', { ascending: false });

            if (error) throw error;

            const container = document.getElementById('app-content');
            if (!container) return;

            if (!drafts || drafts.length === 0) {
                container.innerHTML = '<div style="text-align: center; padding: 40px;">У вас пока нет черновиков</div>';
                return;
            }

            container.innerHTML = `
                <div class="section" style="margin-top: 100px;">
                    <h2 class="section-title">Черновики</h2>
                    <div class="my-properties-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 15px;">
                        ${drafts.map(draft => `
                            <div class="my-prop-card" style="background: white; border-radius: 12px; padding: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); display: flex; gap: 15px; border: 1px solid #e2e8f0;">
                                <img src="${draft.photos && draft.photos[0] ? draft.photos[0] : '/uplouds/logo.png'}" style="width: 90px; height: 90px; object-fit: cover; border-radius: 8px;">
                                <div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                                    <div>
                                        <div style="font-weight: 700; font-size: 14px; margin-bottom: 5px; line-height: 1.3;">${draft.address || 'Без адреса'}</div>
                                        <div style="color: #ff9800; font-weight: 800; font-size: 16px;">${draft.price || 0} ₽</div>
                                    </div>
                                    <div style="display: flex; gap: 6px; margin-top: 10px;">
                                        <button onclick="mainApp.publishDraft(${draft.id})" style="background: #28a745; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-size: 12px; cursor: pointer; flex: 1;"><i class="fas fa-check"></i> Опубл.</button>
                                        <button onclick="mainApp.editProperty(${draft.id})" style="background: #ff9800; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-size: 12px; cursor: pointer;"><i class="fas fa-edit"></i></button>
                                        <button onclick="mainApp.deleteProperty(${draft.id})" style="background: #dc3545; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-size: 12px; cursor: pointer;"><i class="fas fa-trash"></i></button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn-modal-secondary" style="margin-top: 20px; width: 200px;" onclick="mainApp.loadMainPage()">← Назад</button>
                </div>
            `;

        } catch (error) {
            console.error('Ошибка загрузки черновиков:', error);
            document.getElementById('app-content').innerHTML = '<div style="text-align: center; padding: 40px; color: red;">Ошибка загрузки данных</div>';
        }
    },

    async createPropertyCardFull(property, withActions = false) {
        const displayPrice = property.discount_price || property.price;
        const hasDiscount = property.discount_price && property.discount_price < property.price;
        
        let typeIcon = 'fa-home';
        if (property.property_type === 'apartment') typeIcon = 'fa-building';
        else if (property.property_type === 'house') typeIcon = 'fa-home';
        else if (property.property_type === 'land') typeIcon = 'fa-mountain';
        else if (property.property_type === 'ons') typeIcon = 'fa-industry';
        else if (property.property_type === 'dacha') typeIcon = 'fa-campground';
        else if (property.property_type === 'garage') typeIcon = 'fa-car';

        const imageHtml = property.photos && property.photos.length > 0 ?
            `<img src="${property.photos[0]}" style="width: 100%; height: 100%; object-fit: cover;">` :
            `<i class="fas ${typeIcon} fa-3x"></i>`;

        const actionsHtml = withActions ? `
            <div class="property-actions">
                <button class="btn-view" onclick="event.stopPropagation(); mainApp.editProperty(${property.id})">
                    <i class="fas fa-edit"></i> Редактировать
                </button>
                <button class="btn-delete" onclick="event.stopPropagation(); mainApp.deletePropertyNoConfirm(${property.id})">
                    <i class="fas fa-trash"></i> Удалить
                </button>
            </div>
        ` : '';

        return `
            <div class="property-card" onclick="mainApp.showPropertyDetail(${property.id})">
                <div class="property-image">
                    ${imageHtml}
                    <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 3px 8px; border-radius: 4px; font-size: 12px;">
                        ${this.getTypeText(property.property_type)}
                    </div>
                </div>
                <div class="property-info">
                    <div class="property-address">${property.address || 'Адрес не указан'}</div>
                    <div class="property-details">
                        <span><i class="fas fa-expand-arrows-alt"></i> ${property.area || '?'} м²</span>
                    </div>
                    <div class="price-container">
                        ${hasDiscount ? `
                            <div class="price-with-discount">
                                <div class="original-price">${this.formatPrice(property.price)} ₽</div>
                                <div class="discount-price">${this.formatPrice(property.discount_price)}<span class="ruble-symbol">₽</span></div>
                                <div class="discount-percent">-${property.discount_percent}%</div>
                            </div>
                        ` : `
                            <div class="property-price">${this.formatPrice(displayPrice)}<span class="ruble-symbol">₽</span></div>
                        `}
                    </div>
                    ${actionsHtml}
                </div>
            </div>
        `;
    },

    async createDraftCardFull(draft) {
        const displayPrice = draft.discount_price || draft.price;
        const hasRequiredFields = draft.address && draft.area && draft.price;
        
        let typeIcon = 'fa-home';
        if (draft.property_type === 'apartment') typeIcon = 'fa-building';
        else if (draft.property_type === 'house') typeIcon = 'fa-home';
        else if (draft.property_type === 'land') typeIcon = 'fa-mountain';
        else if (draft.property_type === 'ons') typeIcon = 'fa-industry';
        else if (draft.property_type === 'dacha') typeIcon = 'fa-campground';
        else if (draft.property_type === 'garage') typeIcon = 'fa-car';

        const imageHtml = draft.photos && draft.photos.length > 0 ?
            `<img src="${draft.photos[0]}" style="width: 100%; height: 100%; object-fit: cover;">` :
            `<i class="fas ${typeIcon} fa-3x"></i>`;

        return `
            <div class="property-card" onclick="mainApp.editDraft(${draft.id})">
                <div class="property-image">
                    ${imageHtml}
                    <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.7); color: white; padding: 3px 8px; border-radius: 4px; font-size: 12px;">
                        ${this.getTypeText(draft.property_type)}
                    </div>
                </div>
                <div class="property-info">
                    <div class="property-address">${draft.address || 'Адрес не указан'}</div>
                    <div class="property-details">
                        <span><i class="fas fa-expand-arrows-alt"></i> ${draft.area || '?'} м²</span>
                    </div>
                    <div class="price-container">
                        <div class="property-price">${displayPrice ? this.formatPrice(displayPrice) + ' ₽' : 'Цена не указана'}</div>
                    </div>
                    <div class="property-actions">
                        <button class="btn-view" onclick="event.stopPropagation(); mainApp.editDraft(${draft.id})">
                            <i class="fas fa-edit"></i> Редактировать
                        </button>
                        ${hasRequiredFields ? `
                            <button class="btn-draft-publish" onclick="event.stopPropagation(); mainApp.publishDraft(${draft.id})" style="background: #28a745; color: white; border: none; padding: 8px 12px; border-radius: 8px; cursor: pointer;">
                                <i class="fas fa-check-circle"></i> Опубликовать
                            </button>
                        ` : ''}
                        <button class="btn-delete" onclick="event.stopPropagation(); mainApp.deletePropertyNoConfirm(${draft.id})">
                            <i class="fas fa-trash"></i> Удалить
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    async deletePropertyNoConfirm(id) {
        try {
            await this.deleteProperty(id);
            this.showNotification('Объявление удалено', 'success');
            this.loadMyProperties();
        } catch (error) {
            this.showNotification('Ошибка удаления', 'error');
        }
    },

    async showPropertyDetail(propertyId) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        
        try {
            // 1. Запрашиваем объявление из Supabase по ID
            const { data: property, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('id', propertyId)
                .single();

            // 2. Проверка на ошибку
            if (error || !property) {
                console.error('Ошибка загрузки объявления:', error);
                alert('Объявление не найдено');
                return;
            }

            // Дальше всё идет по твоему старому коду
            const isOwner = this.currentUser && 
                (this.currentUser.id === property.realtor_id || this.currentUser.role === 'admin');
            
            const displayPrice = property.discount_price || property.price;
            const hasDiscount = property.discount_price && property.discount_price < property.price;
            
            // Формируем характеристики
            let characteristics = '';
            
            const getRoomsDisplayText = (rooms) => {
                if (!rooms) return '';
                if (rooms === 'studio') return 'Студия';
                if (rooms === '1') return '1';
                if (rooms === '2') return '2';
                if (rooms === '3') return '3';
                if (rooms === '4') return '4';
                if (rooms === '5') return '5 и более';
                const num = parseInt(rooms);
                if (!isNaN(num)) {
                    if (num === 1) return '1 комната';
                    if (num >= 2 && num <= 4) return `${num} комнаты`;
                    return `${num} комнат`;
                }
                return rooms;
            };
            
            const getFloorDisplayText = (floor, totalFloors) => {
                if (!floor) return '';
                if (totalFloors) {
                    return `${floor} из ${totalFloors} этажей`;
                }
                return `${floor} этаж`;
            };
            
            const getWindowMaterialText = (material) => {
                if (!material) return '';
                if (material === 'plastic') return 'Пластиковые';
                if (material === 'wood') return 'Деревянные';
                return material;
            };
            
            const getElevatorText = (elevator) => {
                if (!elevator || !elevator.length) return '';
                if (elevator.includes('passenger')) return 'Пассажирский';
                if (elevator.includes('cargo')) return 'Грузовой';
                return 'Есть';
            };
            
                       // Для квартиры
            if (property.property_type === 'apartment') {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.rooms ? `<div class="characteristic-item"><span class="characteristic-label">Количество комнат:</span> <span class="characteristic-value">${property.rooms === 'studio' ? 'Студия' : property.rooms}</span></div>` : ''}
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Общая площадь:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                        ${property.kitchen_area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь кухни:</span> <span class="characteristic-value">${property.kitchen_area} м²</span></div>` : ''}
                        ${property.floor ? `<div class="characteristic-item"><span class="characteristic-label">Этаж:</span> <span class="characteristic-value">${property.floor} ${property.total_floors ? 'из ' + property.total_floors : ''}</span></div>` : ''}
                        ${property.ceiling_height ? `<div class="characteristic-item"><span class="characteristic-label">Высота потолков:</span> <span class="characteristic-value">${property.ceiling_height} м</span></div>` : ''}
                        ${property.year_built ? `<div class="characteristic-item"><span class="characteristic-label">Год постройки:</span> <span class="characteristic-value">${property.year_built}</span></div>` : ''}
                        ${property.wall_material ? `<div class="characteristic-item"><span class="characteristic-label">Материал стен:</span> <span class="characteristic-value">${this.getWallMaterialText(property.wall_material)}</span></div>` : ''}
                        ${property.heating ? `<div class="characteristic-item"><span class="characteristic-label">Отопление:</span> <span class="characteristic-value">${this.getHeatingText(property.heating)}</span></div>` : ''}
                        ${property.repair ? `<div class="characteristic-item"><span class="characteristic-label">Ремонт:</span> <span class="characteristic-value">${this.getRepairText(property.repair)}</span></div>` : ''}
                        ${property.window_material ? `<div class="characteristic-item"><span class="characteristic-label">Окна:</span> <span class="characteristic-value">${this.getWindowMaterialText(property.window_material)}</span></div>` : ''}
                        ${property.elevator && property.elevator.length > 0 ? `<div class="characteristic-item"><span class="characteristic-label">Лифт:</span> <span class="characteristic-value">${this.getElevatorText(property.elevator)}</span></div>` : ''}
                    </div>
                `;
            }
            // Для дома
            else if (property.property_type === 'house') {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь дома:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                        ${property.kitchen_area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь кухни:</span> <span class="characteristic-value">${property.kitchen_area} м²</span></div>` : ''}
                        ${property.year_built ? `<div class="characteristic-item"><span class="characteristic-label">Год постройки:</span> <span class="characteristic-value">${property.year_built}</span></div>` : ''}
                        ${property.wall_material ? `<div class="characteristic-item"><span class="characteristic-label">Материал стен:</span> <span class="characteristic-value">${this.getWallMaterialText(property.wall_material)}</span></div>` : ''}
                        ${property.heating ? `<div class="characteristic-item"><span class="characteristic-label">Отопление:</span> <span class="characteristic-value">${this.getHeatingText(property.heating)}</span></div>` : ''}
                        ${property.repair ? `<div class="characteristic-item"><span class="characteristic-label">Ремонт:</span> <span class="characteristic-value">${this.getRepairText(property.repair)}</span></div>` : ''}
                        ${property.window_material ? `<div class="characteristic-item"><span class="characteristic-label">Окна:</span> <span class="characteristic-value">${this.getWindowMaterialText(property.window_material)}</span></div>` : ''}
                    </div>
                `;
            }
            // Для дачи
            else if (property.property_type === 'dacha') {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                        ${property.kitchen_area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь кухни:</span> <span class="characteristic-value">${property.kitchen_area} м²</span></div>` : ''}
                        ${property.year_built ? `<div class="characteristic-item"><span class="characteristic-label">Год постройки:</span> <span class="characteristic-value">${property.year_built}</span></div>` : ''}
                        ${property.ceiling_height ? `<div class="characteristic-item"><span class="characteristic-label">Высота потолков:</span> <span class="characteristic-value">${property.ceiling_height} м</span></div>` : ''}
                        ${property.window_material ? `<div class="characteristic-item"><span class="characteristic-label">Окна:</span> <span class="characteristic-value">${this.getWindowMaterialText(property.window_material)}</span></div>` : ''}
                        ${property.repair ? `<div class="characteristic-item"><span class="characteristic-label">Ремонт:</span> <span class="characteristic-value">${this.getRepairText(property.repair)}</span></div>` : ''}
                        ${property.heating ? `<div class="characteristic-item"><span class="characteristic-label">Отопление:</span> <span class="characteristic-value">${this.getHeatingText(property.heating)}</span></div>` : ''}
                        ${property.wall_material ? `<div class="characteristic-item"><span class="characteristic-label">Материал стен:</span> <span class="characteristic-value">${this.getWallMaterialText(property.wall_material)}</span></div>` : ''}
                    </div>
                `;
            }
            // Для ОНС
            else if (property.property_type === 'ons') {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                        ${property.year_built ? `<div class="characteristic-item"><span class="characteristic-label">Год постройки:</span> <span class="characteristic-value">${property.year_built}</span></div>` : ''}
                    </div>
                `;
            }
            // Для гаража
            else if (property.property_type === 'garage') {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                        ${property.year_built ? `<div class="characteristic-item"><span class="characteristic-label">Год постройки:</span> <span class="characteristic-value">${property.year_built}</span></div>` : ''}
                    </div>
                `;
            }
            // Для земли
            else {
                characteristics = `
                    <div class="characteristics-grid">
                        ${property.area ? `<div class="characteristic-item"><span class="characteristic-label">Площадь:</span> <span class="characteristic-value">${property.area} м²</span></div>` : ''}
                    </div>
                `;
            }
            // Блок с координатами в правой колонке (если есть)
            let coordinatesHtml = '';
            if (property.coordinates && property.coordinates.latitude && property.coordinates.longitude) {
                const lat = property.coordinates.latitude;
                const lng = property.coordinates.longitude;
                coordinatesHtml = `
                    <div class="sidebar-section">
                        <h4 class="sidebar-section-title"><i class="fas fa-map-marker-alt"></i> Координаты</h4>
                        <div class="sidebar-section-content">
                            <div class="coordinates-display">
                                <div>Широта: ${lat}</div>
                                <div>Долгота: ${lng}</div>
                            </div>
                            <div style="margin-top: 12px;">
                                <a href="https://yandex.ru/maps/?pt=${lng},${lat}&z=17&l=map" target="_blank" class="map-button" style="display: inline-block; padding: 8px 16px; background: #ff9800; color: white; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: 600;">
                                    <i class="fas fa-map-marked-alt"></i> Открыть на карте
                                </a>
                            </div>
                        </div>
                    </div>
                `;
            }

            // Генерация слайдера для ПК и мобилок
            let photoSlider = '';
            if (property.photos && property.photos.length > 0) {
                if (window.innerWidth > 768) {
                    let slidesHtml = '';
                    property.photos.forEach((photo, index) => {
                        slidesHtml += `
                            <div class="detail-slide-pc ${index === 0 ? 'active' : ''}" data-index="${index}">
                                <img src="${photo}" alt="Фото ${index + 1}" onload="this.style.opacity='1'">
                            </div>
                        `;
                    });
                    
                    let dotsHtml = '';
                    property.photos.forEach((_, index) => {
                        dotsHtml += `<span class="detail-slider-dot ${index === 0 ? 'active' : ''}" onclick="mainApp.goToDetailSlidePC(${index})"></span>`;
                    });
                    
                    photoSlider = `
                        <div class="detail-slider-container-pc">
                            <div class="detail-slider-wrapper-pc">
                                ${slidesHtml}
                            </div>
                            ${property.photos.length > 1 ? `
                                <button class="detail-slider-btn-pc detail-slider-prev-pc" onclick="mainApp.prevSlidePC()">
                                    <i class="fas fa-chevron-left"></i>
                                </button>
                                <button class="detail-slider-btn-pc detail-slider-next-pc" onclick="mainApp.nextSlidePC()">
                                    <i class="fas fa-chevron-right"></i>
                                </button>
                                <div class="detail-slider-dots-pc">${dotsHtml}</div>
                            ` : ''}
                            <div class="detail-slider-count-pc">1 / ${property.photos.length}</div>
                        </div>
                    `;
                } else {
                    let slides = '';
                    property.photos.forEach((photo, index) => {
                        slides += `<div class="detail-slide" data-index="${index}">
                            <img src="${photo}" alt="Фото ${index + 1}" loading="lazy">
                        </div>`;
                    });

                    let dots = '';
                    property.photos.forEach((_, index) => {
                        dots += `<span class="detail-slider-dot ${index === 0 ? 'active' : ''}" onclick="mainApp.goToDetailSlide(${index})"></span>`;
                    });

                    photoSlider = `
                        <div class="detail-slider-container-large">
                            <div class="detail-slider-scroll" id="detailSliderScroll">
                                <div class="detail-slider-track">
                                    ${slides}
                                </div>
                            </div>
                            <div class="detail-slider-overlay">
                                ${property.photos.length > 1 ? `
                                    <button class="detail-slider-btn detail-slider-prev" onclick="mainApp.changeDetailSlide(-1)">
                                        <i class="fas fa-chevron-left"></i>
                                    </button>
                                    <button class="detail-slider-btn detail-slider-next" onclick="mainApp.changeDetailSlide(1)">
                                        <i class="fas fa-chevron-right"></i>
                                    </button>
                                    <div class="detail-slider-nav">${dots}</div>
                                ` : ''}
                                <div class="detail-slider-count">1 / ${property.photos.length}</div>
                            </div>
                        </div>
                    `;
                }
            } else {
                let typeIcon = 'fa-home';
                if (property.property_type === 'apartment') typeIcon = 'fa-building';
                else if (property.property_type === 'house') typeIcon = 'fa-home';
                else if (property.property_type === 'land') typeIcon = 'fa-mountain';
                else if (property.property_type === 'ons') typeIcon = 'fa-industry';
                else if (property.property_type === 'dacha') typeIcon = 'fa-campground';
                else if (property.property_type === 'garage') typeIcon = 'fa-car';
                
                photoSlider = `
                    <div style="width: 100%; height: 400px; background: linear-gradient(135deg, #6c757d, #8e9aa5); display: flex; align-items: center; justify-content: center; border-radius: 20px;">
                        <div style="text-align: center; color: white;">
                            <i class="fas ${typeIcon} fa-5x" style="opacity: 0.5; margin-bottom: 20px;"></i>
                            <p style="opacity: 0.7; font-size: 18px;">Нет фотографий</p>
                        </div>
                    </div>
                `;
            }

            const descriptionHtml = property.description ? `
                <div class="description-text" id="descriptionText">${this.escapeHtml(property.description)}</div>
                ${property.description.length > 300 ? `
                    <button class="read-more-btn" id="readMoreBtn" onclick="mainApp.toggleDescription()">
                        <span>Читать далее</span> <i class="fas fa-chevron-down"></i>
                    </button>
                ` : ''}
            ` : '<p style="color: #a0aec0;">Описание отсутствует</p>';

            const editButton = isOwner ? `
                <button class="edit-property-btn" onclick="mainApp.editProperty(${property.id})">
                    <i class="fas fa-edit"></i> Редактировать объявление
                </button>
            ` : '';

            const phoneHtml = (isOwner && property.phone) ? `
                <div class="realtor-contact">
                    <h4 class="realtor-contact-title"><i class="fas fa-phone-alt"></i> Контактный телефон</h4>
                    <div class="realtor-phone">
                        <i class="fas fa-phone"></i>
                        <a href="tel:${property.phone}">${this.formatPhoneForDisplay(property.phone)}</a>
                    </div>
                    <div class="realtor-note">
                        <i class="fas fa-info-circle"></i> Этот номер видите только вы
                    </div>
                </div>
            ` : '';

            const cadastralHtml = (property.cadastral_number && property.cadastral_number !== '48:14:0000000:00') ? `
                <div class="sidebar-section">
                    <h4 class="sidebar-section-title"><i class="fas fa-qrcode"></i> Кадастровый номер</h4>
                    <div class="sidebar-section-content">
                        <a href="https://pkk.rosreestr.ru/#/search/${encodeURIComponent(property.cadastral_number)}" target="_blank">
                            ${property.cadastral_number}
                        </a>
                    </div>
                </div>
            ` : '';

            let mapUrl = '';
            if (property.coordinates && property.coordinates.latitude && property.coordinates.longitude) {
                mapUrl = `https://yandex.ru/maps/?pt=${property.coordinates.longitude},${property.coordinates.latitude}&z=17&l=map`;
            } else if (property.address) {
                mapUrl = `https://yandex.ru/maps/?text=${encodeURIComponent(property.address)}`;
            } else {
                mapUrl = 'https://yandex.ru/maps/';
            }

            const addressHtml = `
                <div class="property-detail-header">
                    <h1 class="property-detail-address" onclick="window.open('${mapUrl}', '_blank')" style="cursor: pointer;">
                        ${property.address || 'Адрес не указан'}
                        <i class="fas fa-external-link-alt" style="font-size: 16px; margin-left: 10px; opacity: 0.7;"></i>
                    </h1>
                    <span class="property-detail-type-badge">
                        <i class="fas ${property.property_type === 'apartment' ? 'fa-building' : 
                            property.property_type === 'house' ? 'fa-home' : 
                            property.property_type === 'land' ? 'fa-mountain' : 
                            property.property_type === 'ons' ? 'fa-industry' : 
                            property.property_type === 'dacha' ? 'fa-campground' : 'fa-car'}"></i>
                        ${this.getTypeText(property.property_type)}
                    </span>
                </div>
            `;
                        
            const publishDate = new Date(property.created_at).toLocaleDateString('ru-RU', {
                day: 'numeric', month: 'long', year: 'numeric'
            });

            const html = `
                <div class="property-detail-page">
                    <button class="back-button" onclick="mainApp.loadMainPage()">
                        <i class="fas fa-arrow-left"></i> Назад к объявлениям
                    </button>

                    <div class="property-detail-split">
                        <div class="property-detail-left">
                            ${photoSlider}
                            ${addressHtml}

                            <div class="property-characteristics">
                                <h3 class="section-subtitle"><i class="fas fa-chart-bar"></i> Характеристики</h3>
                                ${characteristics}
                            </div>

                            <div class="property-description">
                                <h3 class="section-subtitle"><i class="fas fa-align-left"></i> Описание</h3>
                                <div class="description-content">
                                    ${descriptionHtml}
                                </div>
                            </div>
                            
                            ${phoneHtml}
                        </div>

                                                <div class="property-detail-right">
                            <div class="price-card">
                                <div class="price-label">Цена</div>
                                <div class="price-current">${this.formatPrice(displayPrice)} ₽</div>
                                ${hasDiscount ? `
                                    <div class="price-old">${this.formatPrice(property.price)} ₽</div>
                                    <div class="price-discount-badge">-${property.discount_percent}%</div>
                                ` : ''}
                                
                                ${property.area ? `
                                    <div class="price-per-meter">
                                        <span>Цена за м²</span>
                                        <strong>${this.formatPrice(Math.round(displayPrice / property.area))} ₽</strong>
                                    </div>
                                ` : ''}
                            </div>

                           <div class="property-meta">
                                <div class="meta-item">
                                    <i class="fas fa-calendar"></i> Добавлено: ${publishDate}
                                </div>
                                <div class="meta-item">
                                    <i class="fas fa-hashtag"></i> № ${property.property_number || property.id}
                                </div>
                            </div>

                            ${cadastralHtml}

                            <!-- ВОТ ОНА, КНОПКА ПОДЕЛИТЬСЯ -->
                            <button class="btn-modal-secondary" onclick="mainApp.shareProperty()" style="width: 100%; margin-bottom: 15px; display: flex; align-items: center; justify-content: center; gap: 10px; padding: 14px; border-radius: 8px; background: white; border: 2px solid #e2e8f0; cursor: pointer; font-weight: 600; color: #4a5568; transition: all 0.3s ease;">
                                <i class="fas fa-share-alt"></i> Поделиться
                            </button>

                            ${editButton}
                        </div>
                        `;

             document.getElementById('app-content').innerHTML = html;
            
            // СОХРАНЯЕМ ФОТО И СБРАСЫВАЕМ СЛАЙДЕР
            this.propertyPhotos = property.photos || [];
            this.currentDetailSlide = 0;
            
            this.initPhotoSwipe();
            this.initMobileSliderButtons();
            
            // Обновляем ПК-слайдер на первый кадр
            this.updateSlidePC();
            
            const descElement = document.getElementById('descriptionText');
            if (descElement && descElement.textContent.length > 300) {
                descElement.classList.add('collapsed');
            }
            
            this.injectMobileDetailHeader(propertyId, property);
            this.injectMobilePriceBlock(property);
            
        } catch (error) {
            console.error('Ошибка загрузки объявления:', error);
            alert('Ошибка загрузки объявления');
        }
    },
 
initPhotoSwipe() {
    // Только для мобильных устройств
    if (window.innerWidth > 768) return;

    const scrollContainer = document.querySelector('.detail-slider-scroll');
    if (!scrollContainer) return;

    // Настраиваем обработчик на существующий контейнер
    this.setupPhotoSwipe(scrollContainer);
},


setupPhotoSwipe(scrollContainer) {
    const slides = scrollContainer.querySelectorAll('.detail-slide');
    const total = slides.length;
    if (total === 0) return;

    // СОЗДАЕМ СЧЕТЧИК ДИНАМИЧЕСКИ
    const overlay = document.querySelector('.detail-slider-overlay');
    if (!overlay) return;

    // Удаляем старый счетчик, если есть
    const oldCounter = overlay.querySelector('.detail-slider-count');
    if (oldCounter) oldCounter.remove();

    // Создаем новый счетчик
    const counter = document.createElement('div');
    counter.className = 'detail-slider-count';
    counter.textContent = `1 / ${total}`;
    overlay.appendChild(counter);

    // Удаляем старый обработчик, если был
    if (this._scrollHandler) {
        scrollContainer.removeEventListener('scroll', this._scrollHandler);
    }

    // Новый обработчик
    this._scrollHandler = function() {
        const slideWidth = this.clientWidth;
        const scrollLeft = this.scrollLeft;
        const index = Math.round(scrollLeft / slideWidth);
        const display = Math.max(0, Math.min(index, total - 1)) + 1;
        counter.textContent = `${display} / ${total}`;
    };
    
    scrollContainer.addEventListener('scroll', this._scrollHandler);

    console.log('✅ Счётчик создан динамически, без мерцания');
},
updatePhotoCounter() {
    const sliderContainer = document.querySelector('.detail-slider-container-large');
    const counter = document.querySelector('.detail-slider-count');
    const dots = document.querySelectorAll('.detail-slider-dot');
    
    if (!sliderContainer || !counter) return;
    
    const slideWidth = sliderContainer.clientWidth;
    const scrollLeft = sliderContainer.scrollLeft;
    const currentIndex = Math.round(scrollLeft / slideWidth);
    const totalSlides = document.querySelectorAll('.detail-slide').length;
    
    if (totalSlides > 0 && !isNaN(currentIndex)) {
        const validIndex = Math.min(Math.max(currentIndex, 0), totalSlides - 1);
        const displayIndex = validIndex + 1;
        counter.textContent = `${displayIndex}/${totalSlides}`;
        
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === validIndex);
        });
    }
},
    changeDetailSlide(direction) {
        const slides = document.querySelectorAll('.detail-slide');
        const dots = document.querySelectorAll('.detail-slider-dot');
        const countSpan = document.getElementById('currentSlideNum');
        
        if (!slides.length) return;
        
        slides.forEach(slide => slide.classList.remove('active'));
        if (dots.length) dots.forEach(dot => dot.classList.remove('active'));
        
        this.currentDetailSlide = (this.currentDetailSlide + direction + slides.length) % slides.length;
        
        slides[this.currentDetailSlide].classList.add('active');
        if (dots.length && dots[this.currentDetailSlide]) {
            dots[this.currentDetailSlide].classList.add('active');
        }
        if (countSpan) countSpan.textContent = this.currentDetailSlide + 1;
    },

    goToDetailSlide(index) {
        const slides = document.querySelectorAll('.detail-slide');
        const dots = document.querySelectorAll('.detail-slider-dot');
        const countSpan = document.getElementById('currentSlideNum');
        
        if (!slides.length) return;
        
        slides.forEach(slide => slide.classList.remove('active'));
        if (dots.length) dots.forEach(dot => dot.classList.remove('active'));
        
        this.currentDetailSlide = index;
        
        slides[this.currentDetailSlide].classList.add('active');
        if (dots.length && dots[this.currentDetailSlide]) {
            dots[this.currentDetailSlide].classList.add('active');
        }
        if (countSpan) countSpan.textContent = this.currentDetailSlide + 1;
    },

    toggleDescription() {
        const desc = document.getElementById('descriptionText');
        const btn = document.getElementById('readMoreBtn');
        if (!desc || !btn) return;
        
        if (desc.classList.contains('collapsed')) {
            desc.classList.remove('collapsed');
            btn.innerHTML = '<span>Свернуть</span> <i class="fas fa-chevron-up"></i>';
        } else {
            desc.classList.add('collapsed');
            btn.innerHTML = '<span>Читать далее</span> <i class="fas fa-chevron-down"></i>';
        }
    },

    loadSearchPage() {
        const html = `
            <div class="search-page-full">
                <div class="search-filters-full">
                    <div class="filters-container">
                        <h2 class="filters-title">
                            <i class="fas fa-sliders-h"></i> 
                            Поиск недвижимости
                        </h2>
                        
                        <div class="filters-grid">
                            <div class="filter-group">
                                <label class="filter-label">
                                    <i class="fas fa-building"></i> Тип недвижимости
                                </label>
                                <select class="filter-select" id="searchType">
                                    <option value="all">Все типы</option>
                                    <option value="apartment">Квартиры</option>
                                    <option value="house">Дома</option>
                                    <option value="land">Земельные участки</option>
                                    <option value="ons">ОНС</option>
                                    <option value="dacha">Дача</option>
                                    <option value="garage">Гараж</option>
                                </select>
                            </div>
                            
                            <div class="filter-group">
                                <label class="filter-label">
                                    <i class="fas fa-tag"></i> Цена, ₽
                                </label>
                                <div class="price-range">
                                    <input type="text" class="filter-input" id="searchPriceMin" placeholder="от" oninput="mainApp.formatPriceInput(this)">
                                    <span class="range-separator">—</span>
                                    <input type="text" class="filter-input" id="searchPriceMax" placeholder="до" oninput="mainApp.formatPriceInput(this)">
                                </div>
                            </div>
                            
                            <div class="filter-group">
                                <label class="filter-label">
                                    <i class="fas fa-expand-arrows-alt"></i> Площадь, м²
                                </label>
                                <div class="price-range">
                                    <input type="number" class="filter-input" id="searchAreaMin" placeholder="от" step="0.01">
                                    <span class="range-separator">—</span>
                                    <input type="number" id="searchAreaFrom" class="search-filter-input" placeholder="до" autocomplete="off">
                            </div>
                            
                            <div class="filter-group">
                                <label class="filter-label">
                                    <i class="fas fa-arrows-alt"></i> Комнат
                                </label>
                                <select class="filter-select" id="searchRooms">
                                    <option value="all">Любые</option>
                                    <option value="studio">Студия</option>
                                    <option value="1">1 комната</option>
                                    <option value="2">2 комнаты</option>
                                    <option value="3">3 комнаты</option>
                                    <option value="4">4+ комнаты</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="filters-actions">
                            <button class="filter-btn filter-btn-primary" onclick="mainApp.applySearchFilters()">
                                <i class="fas fa-search"></i> Найти
                            </button>
                            <button class="filter-btn filter-btn-secondary" onclick="mainApp.resetSearchFilters()">
                                <i class="fas fa-redo"></i> Сбросить
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="search-results-full">
                    <div class="results-header">
                        <div class="results-count" id="searchResultsCount">Загрузка объявлений...</div>
                        <div class="results-sort">
                            <span>Сортировать:</span>
                            <select id="searchSort" onchange="mainApp.sortSearchResults()">
                                <option value="newest">Сначала новые</option>
                                <option value="price_asc">Цена (по возрастанию)</option>
                                <option value="price_desc">Цена (по убыванию)</option>
                                <option value="area_desc">Площадь (по убыванию)</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="properties-grid-full" id="searchResults">
                        <div style="text-align: center; padding: 60px;">
                            <i class="fas fa-spinner fa-spin fa-3x"></i>
                            <p style="margin-top: 20px;">Загрузка объявлений...</p>
                        </div>
                    </div>
                </div>
                
                <button class="back-button-full" onclick="mainApp.loadMainPage()">
                    <i class="fas fa-arrow-left"></i> На главную
                </button>
            </div>
        `;
        
        document.getElementById('app-content').innerHTML = html;
        this.initPhotoSwipe();
        this.loadAllPropertiesForSearch();
        
        setTimeout(() => {
            const inputs = ['searchPriceMin', 'searchPriceMax', 'searchAreaMin', 'searchAreaMax'];
            inputs.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') this.applySearchFilters();
                    });
                }
            });
        }, 100);
    },

    async displaySearchResults(properties) {
        const container = document.getElementById('searchResults');
        if (!container) return;
        
        if (!properties || properties.length === 0) {
            container.innerHTML = `
                <div style="text-align: center; padding: 60px;">
                    <i class="fas fa-search fa-3x" style="color: #cbd5e0; margin-bottom: 20px;"></i>
                    <h3 style="color: #1a202c;">Ничего не найдено</h3>
                    <p style="color: #718096;">Попробуйте изменить параметры поиска</p>
                </div>
            `;
            return;
        }
        
        const sortValue = document.getElementById('searchSort')?.value || 'newest';
        const sortedProperties = this.sortProperties(properties, sortValue);
        
        container.innerHTML = '';
        
        for (const prop of sortedProperties) {
            const card = this.createPropertyCard(prop);
            container.appendChild(card);
        }
        
        const countEl = document.getElementById('searchResultsCount');
        if (countEl) {
            const count = properties.length;
            const word = this.getDeclension(count, 'объявление', 'объявления', 'объявлений');
            countEl.innerHTML = `Найдено: <span>${count}</span> ${word}`;
        }
    },

    sortProperties(properties, sortValue) {
        const sorted = [...properties];
        
        switch(sortValue) {
            case 'newest':
                return sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            case 'price_asc':
                return sorted.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price));
            case 'price_desc':
                return sorted.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price));
            case 'area_desc':
                return sorted.sort((a, b) => (b.area || 0) - (a.area || 0));
            default:
                return sorted;
        }
    },

    async loadAllPropertiesForSearch() {
        
            const { data: properties, error } = await window.supabaseClient
    .from('properties')
    .select('*')
    .eq('status', 'active')
    .order('created_at', { ascending: false });
    
if (error) throw error;
    },

    async applySearchFilters() {
        const type = document.getElementById('searchType')?.value || 'all';
        let priceMin = document.getElementById('searchPriceMin')?.value.replace(/\s/g, '') || '';
        let priceMax = document.getElementById('searchPriceMax')?.value.replace(/\s/g, '') || '';
        const areaMin = parseFloat(document.getElementById('searchAreaMin')?.value) || 0;
        const areaMax = parseFloat(document.getElementById('searchAreaMax')?.value) || Infinity;
        const rooms = document.getElementById('searchRooms')?.value || 'all';
        
        priceMin = priceMin ? parseInt(priceMin) : 0;
        priceMax = priceMax ? parseInt(priceMax) : Infinity;
        
        const container = document.getElementById('searchResults');
        if (container) {
            container.innerHTML = '<div style="text-align: center; padding: 60px;"><i class="fas fa-spinner fa-spin fa-3x"></i><p style="margin-top: 20px;">Поиск...</p></div>';
        }
        
        try {
                        const { data: propertiesData, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('status', 'active');
            if (error) throw error;
            let properties = propertiesData || [];
            
            if (type !== 'all') {
                properties = properties.filter(p => p.property_type === type);
            }
            
            if (rooms !== 'all') {
                if (rooms === '4') {
                    properties = properties.filter(p => p.rooms === '4' || p.rooms === '5');
                } else {
                    properties = properties.filter(p => p.rooms === rooms);
                }
            }
            
            properties = properties.filter(p => {
                const price = p.discount_price || p.price;
                return price >= priceMin && price <= priceMax;
            });
            
            properties = properties.filter(p => {
                const area = p.area || 0;
                return area >= areaMin && area <= areaMax;
            });
            
            await this.displaySearchResults(properties);
            
        } catch (error) {
            console.error('Ошибка поиска:', error);
            if (container) {
                container.innerHTML = '<div style="text-align: center; padding: 60px;"><i class="fas fa-exclamation-triangle fa-3x"></i><h3>Ошибка поиска</h3><p>Попробуйте позже</p></div>';
            }
        }
    },

    async resetSearchFilters() {
        const typeSelect = document.getElementById('searchType');
        const priceMin = document.getElementById('searchPriceMin');
        const priceMax = document.getElementById('searchPriceMax');
        const areaMin = document.getElementById('searchAreaMin');
        const areaMax = document.getElementById('searchAreaMax');
        const roomsSelect = document.getElementById('searchRooms');
        const sortSelect = document.getElementById('searchSort');
        
        if (typeSelect) typeSelect.value = 'all';
        if (priceMin) priceMin.value = '';
        if (priceMax) priceMax.value = '';
        if (areaMin) areaMin.value = '';
        if (areaMax) areaMax.value = '';
        if (roomsSelect) roomsSelect.value = 'all';
        if (sortSelect) sortSelect.value = 'newest';
        
        if (this.allPropertiesForSearch) {
            await this.displaySearchResults(this.allPropertiesForSearch);
        } else {
            await this.loadAllPropertiesForSearch();
        }
    },

    async sortSearchResults() {
        const sortValue = document.getElementById('searchSort')?.value;
        const currentProperties = this.allPropertiesForSearch;
        
        if (currentProperties) {
            const sorted = this.sortProperties(currentProperties, sortValue);
            await this.displaySearchResults(sorted);
        }
    },

    formatPriceInput(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 0) {
            value = parseInt(value).toLocaleString('ru-RU');
        }
        input.value = value;
    },

    getDeclension(number, one, two, five) {
        let n = Math.abs(number);
        n %= 100;
        if (n >= 5 && n <= 20) return five;
        n %= 10;
        if (n === 1) return one;
        if (n >= 2 && n <= 4) return two;
        return five;
    },

    // ==================== ФУНКЦИИ ДЛЯ РАБОТЫ С ОБЪЯВЛЕНИЯМИ ====================

    showStep1() {
    if (!this.currentUser || (this.currentUser.role !== 'realtor' && this.currentUser.role !== 'admin')) {
        alert('Только риэлторы могут добавлять объявления');
        return;
    }
    
    this.resetNewProperty();
    this.showModal('step1Modal');
    
    // Скроллим к верху
    setTimeout(() => {
        const modalBody = document.querySelector('#step1Modal .modal-body');
        if (modalBody) {
            modalBody.scrollTop = 0;
        }
    }, 50);
},

    showModal(id) {
        document.getElementById(id).style.display = 'flex';
    },

    hideModal(id) {
        document.getElementById(id).style.display = 'none';
    },

    resetNewProperty() {
        this.newProperty = {
            property_type: null,
            address: '',
            coordinates: null,
            cadastral_number: '',
            area: null,
            kitchen_area: null,
            ceiling_height: null,
            window_material: '',
            floor: null,
            total_floors: null,
            price: null,
            discount_price: null,
            discount_percent: 0,
            rooms: null,
            year_built: null,
            repair: '',
            wall_material: '',
            heating: '',
            elevator: [],
            description: '',
            photos: [],
            phone: '',
            status: 'active'
        };
        this.currentDraftId = null;
        this.currentEditId = null;
    },

selectPropertyType(type, element) {
    this.newProperty.property_type = type;
    document.querySelectorAll('.property-type-btn').forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');

    // Скрываем все блоки характеристик
    document.getElementById('houseCharacteristics').style.display = 'none';
    document.getElementById('apartmentCharacteristics').style.display = 'none';
    document.getElementById('dachaCharacteristics').style.display = 'none';
    document.getElementById('onsCharacteristics').style.display = 'none';
    document.getElementById('garageCharacteristics').style.display = 'none'; // Добавить
    document.getElementById('kitchenAreaGroup').style.display = 'none';
    document.getElementById('ceilingHeightGroup').style.display = 'none';
    document.getElementById('windowMaterialGroup').style.display = 'none';
    document.getElementById('repairGroup').style.display = 'none';

    // Показываем нужные блоки
    if (type === 'apartment') {
        document.getElementById('apartmentCharacteristics').style.display = 'block';
        document.getElementById('kitchenAreaGroup').style.display = 'block';
    } else if (type === 'house') {
        document.getElementById('houseCharacteristics').style.display = 'block';
        document.getElementById('kitchenAreaGroup').style.display = 'block';
    } else if (type === 'dacha') {
        document.getElementById('dachaCharacteristics').style.display = 'block';
    } else if (type === 'ons') {
        document.getElementById('onsCharacteristics').style.display = 'block';
    } else if (type === 'garage') {
        document.getElementById('garageCharacteristics').style.display = 'block';
    }
},

   nextToStep2() {
            // Если мы редактируем, подставляем старые данные
        if (this.editingPropertyId && this.newProperty) {
            if (document.getElementById('addressInput')) document.getElementById('addressInput').value = this.newProperty.address || '';
            if (document.getElementById('cadastralInput')) document.getElementById('cadastralInput').value = this.newProperty.cadastral_number || '';
        }
    if (!this.newProperty.property_type) {
        alert('Выберите тип недвижимости');
        return;
    }
    this.hideModal('step1Modal');
    this.showModal('step2Modal');
    
    // Скроллим к верху модалки после открытия
    setTimeout(() => {
        const modalBody = document.querySelector('#step2Modal .modal-body');
        if (modalBody) {
            modalBody.scrollTop = 0;
        }
        const modalContent = document.querySelector('#step2Modal .modal-content');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
    }, 50);
},

    prevToStep1() {
    this.hideModal('step2Modal');
    this.showModal('step1Modal');
    
    // Скроллим к верху модалки выбора типа
    setTimeout(() => {
        const modalBody = document.querySelector('#step1Modal .modal-body');
        if (modalBody) {
            modalBody.scrollTop = 0;
        }
        const modalContent = document.querySelector('#step1Modal .modal-content');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
    }, 50);
},

    nextToStep3() {
                if (this.editingPropertyId && this.newProperty) {
            if (document.getElementById('areaInput')) document.getElementById('areaInput').value = this.newProperty.area || '';
            if (document.getElementById('originalPriceInput')) document.getElementById('originalPriceInput').value = this.newProperty.price || '';
            if (document.getElementById('discountPriceInput')) document.getElementById('discountPriceInput').value = this.newProperty.discount_price || '';
            if (typeof this.renderPhotos === 'function') this.renderPhotos(); // Отрисовка старых фото
        }
                if (this.editingPropertyId && this.newProperty) {
            if (document.getElementById('areaInput')) document.getElementById('areaInput').value = this.newProperty.area || '';
            if (document.getElementById('originalPriceInput')) document.getElementById('originalPriceInput').value = this.newProperty.price || '';
            if (document.getElementById('discountPriceInput')) document.getElementById('discountPriceInput').value = this.newProperty.discount_price || '';
            
            // Отрисовываем фото, которые уже есть
            if (typeof this.renderPhotos === 'function') this.renderPhotos();
        }
    const address = document.getElementById('addressInput')?.value.trim();
    if (!address) {
        alert('Введите адрес объекта');
        return;
    }
    this.newProperty.address = address;

    const coordinatesStr = document.getElementById('coordinatesInput')?.value.trim();
    if (coordinatesStr) {
        const parts = coordinatesStr.split(',').map(s => parseFloat(s.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            this.newProperty.coordinates = { latitude: parts[0], longitude: parts[1] };
        }
    }

    const cadastral = document.getElementById('cadastralInput')?.value;
    if (cadastral && cadastral !== '48:14:0000000:00') {
        this.newProperty.cadastral_number = cadastral;
    }

    this.hideModal('step2Modal');
    this.showModal('step3Modal');
    
    
    setTimeout(() => {
        const modalBody = document.querySelector('#step3Modal .modal-body');
        if (modalBody) {
            modalBody.scrollTop = 0;
        }
        const modalContent = document.querySelector('#step3Modal .modal-content');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
        // Дополнительно скроллим окно модалки
        const modal = document.querySelector('#step3Modal');
        if (modal) {
            modal.scrollTop = 0;
        }
    }, 100); // Немного больше задержки для полной загрузки контента
},

    prevToStep2() {
    this.hideModal('step3Modal');
    this.showModal('step2Modal');
    
    // Скроллим к верху модалки расположения
    setTimeout(() => {
        const modalBody = document.querySelector('#step2Modal .modal-body');
        if (modalBody) {
            modalBody.scrollTop = 0;
        }
        const modalContent = document.querySelector('#step2Modal .modal-content');
        if (modalContent) {
            modalContent.scrollTop = 0;
        }
    }, 50);
},

    validateDiscountPrice() {
        const original = document.getElementById('originalPriceInput')?.value.replace(/\s/g, '');
        const discount = document.getElementById('discountPriceInput')?.value.replace(/\s/g, '');
        const errorEl = document.getElementById('discountPriceError');
        
        if (original && discount && parseInt(discount) > parseInt(original)) {
            if (errorEl) errorEl.style.display = 'block';
            return false;
        } else {
            if (errorEl) errorEl.style.display = 'none';
            return true;
        }
    },

    calculateDiscountPercent() {
        const original = document.getElementById('originalPriceInput')?.value.replace(/\s/g, '');
        const discount = document.getElementById('discountPriceInput')?.value.replace(/\s/g, '');
        
        if (original && discount && parseInt(discount) < parseInt(original)) {
            const percent = Math.round((1 - parseInt(discount) / parseInt(original)) * 100);
            document.getElementById('discountPercentValue').textContent = percent;
            document.getElementById('discountPercentContainer').style.display = 'block';
            this.newProperty.discount_percent = percent;
        } else {
            document.getElementById('discountPercentContainer').style.display = 'none';
            this.newProperty.discount_percent = 0;
        }
    },

    nextToStep4() {
    const area = parseFloat(document.getElementById('areaInput')?.value);
    const priceInput = document.getElementById('originalPriceInput')?.value;
    const price = parseInt(priceInput?.replace(/\s/g, ''));
    
    if (!this.validateDiscountPrice()) {
        alert('Цена со скидкой не может быть больше цены без скидки');
        return;
    }

    if (!area || area <= 0) {
        alert('Укажите общую площадь');
        return;
    }
    if (!price || price <= 0) {
        alert('Укажите цену');
        return;
    }

    this.newProperty.area = area;
    this.newProperty.price = price;

    const type = this.newProperty.property_type;
    
    if (type === 'apartment') {
    this.newProperty.kitchen_area = parseFloat(document.getElementById('kitchenAreaInput')?.value) || null;
    this.newProperty.rooms = document.querySelector('#apartmentCharacteristics .custom-dropdown-option.selected')?.getAttribute('data-value') || null;
    this.newProperty.year_built = parseInt(document.getElementById('apartmentYearBuiltInput')?.value) || null;
    this.newProperty.ceiling_height = parseFloat(document.getElementById('apartmentCeilingHeightInput')?.value) || null;
    this.newProperty.window_material = document.querySelector('#apartmentWindowMaterialContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
    this.newProperty.floor = parseInt(document.getElementById('apartmentFloorInput')?.value) || null;
    this.newProperty.total_floors = parseInt(document.getElementById('apartmentTotalFloorsInput')?.value) || null;
    this.newProperty.repair = document.querySelector('#apartmentRepairContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
    this.newProperty.wall_material = document.querySelector('#apartmentWallMaterialContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
    this.newProperty.heating = document.querySelector('#apartmentHeatingContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
     if (type === 'ons') {
        this.newProperty.year_built = parseInt(document.getElementById('onsYearBuiltInput')?.value) || null;
    } else if (type === 'garage') {
        this.newProperty.year_built = parseInt(document.getElementById('garageYearBuiltInput')?.value) || null;
    }
    // ИСПРАВЛЕНИЕ: elevator теперь строка, а не массив
    const elevatorValue = document.querySelector('#apartmentElevatorContainer .custom-dropdown-option.selected')?.getAttribute('data-value');
    this.newProperty.elevator = (elevatorValue && elevatorValue !== 'none') ? elevatorValue : null;
    

    } else if (type === 'house') {
        this.newProperty.kitchen_area = parseFloat(document.getElementById('kitchenAreaInput')?.value) || null;
        this.newProperty.year_built = parseInt(document.getElementById('houseYearBuiltInput')?.value) || null;
        this.newProperty.heating = document.querySelector('#houseHeatingContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.wall_material = document.querySelector('#houseWallTypeContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.repair = document.querySelector('#houseRepairContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.window_material = document.querySelector('#houseWindowMaterialContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
    } else if (type === 'dacha') {
        this.newProperty.year_built = parseInt(document.getElementById('dachaYearBuiltInput')?.value) || null;
        this.newProperty.ceiling_height = parseFloat(document.getElementById('dachaCeilingHeightInput')?.value) || null;
        this.newProperty.window_material = document.querySelector('#dachaWindowMaterialContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.repair = document.querySelector('#dachaRepairContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.heating = document.querySelector('#dachaHeatingContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
        this.newProperty.wall_material = document.querySelector('#dachaWallTypeContainer .custom-dropdown-option.selected')?.getAttribute('data-value') || '';
    } else if (type === 'ons') {
        this.newProperty.year_built = parseInt(document.getElementById('onsYearBuiltInput')?.value) || null;
    } else if (type === 'garage') {
        this.newProperty.year_built = parseInt(document.getElementById('yearBuiltInput')?.value) || null;
    }

    const discountInput = document.getElementById('discountPriceInput')?.value;
    if (discountInput) {
        const discount = parseInt(discountInput.replace(/\s/g, ''));
        if (discount && discount < price) {
            this.newProperty.discount_price = discount;
            this.calculateDiscountPercent();
        }
    }

    this.hideModal('step3Modal');
    this.showModal('step4Modal');
},

    prevToStep3() {
        this.hideModal('step4Modal');
        this.showModal('step3Modal');
    },

    nextToStep5() {
        const description = document.getElementById('descriptionInput')?.value.trim();
        if (!description) {
            alert('Добавьте описание');
            return;
        }
        this.newProperty.description = description;
        
        this.hideModal('step4Modal');
        this.showModal('step5Modal');
    },

    prevToStep4() {
        this.hideModal('step5Modal');
        this.showModal('step4Modal');
    },

 
   // ЗАМЕНИТЕ ВЕСЬ БЛОК С МЕТОДАМИ РАБОТЫ С ФОТО НА ЭТИ:

// ==================== МЕТОДЫ ДЛЯ РАБОТЫ С ФОТОГРАФИЯМИ ====================

async handlePhotosUpload(event) {
    const files = event.target.files;
    
    if (files.length + this.newProperty.photos.length > 10) {
        this.showNotification('Максимум 10 фотографий', 'error');
        return;
    }

    const uploadBtn = document.querySelector('.photo-upload-btn');
    const originalHtml = uploadBtn.innerHTML;
    uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span>Загрузка...</span>';
    uploadBtn.style.pointerEvents = 'none';

    try {
        // Загружаем фото в Supabase Storage
        let uploadedUrls = [];
        if (files && files.length > 0) {
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                 console.log(`📸 Сжатие фото ${i + 1} из ${files.length}...`);
                const compressedFile = await this.compressImage(files[i]);
                const fileExt = file.name.split('.').pop();
                const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

                const { data, error } = await window.supabaseClient.storage
                    .from('properties')
                    .upload(fileName, compressedFile);

                if (error) {
                    console.error('Ошибка загрузки фото:', error);
                    throw new Error('Не удалось загрузить фото: ' + error.message);
                }

                const { data: { publicUrl } } = window.supabaseClient.storage
                    .from('properties')
                    .getPublicUrl(fileName);

                uploadedUrls.push(publicUrl);
            }
        }
        
        // Если фото успешно загрузились
        if (uploadedUrls.length > 0) {
            uploadedUrls.forEach(url => {
                this.newProperty.photos.push(url);
            });
            
            this.renderPhotos();
            this.showNotification(`Загружено ${uploadedUrls.length} фото`, 'success');
            console.log('✅ Фото загружены:', this.newProperty.photos);
        }
    } catch (error) {
        console.error('❌ Ошибка загрузки фото:', error);
        this.showNotification('Ошибка загрузки фото: ' + error.message, 'error');
    } finally {
        uploadBtn.innerHTML = originalHtml;
        uploadBtn.style.pointerEvents = 'auto';
        event.target.value = ''; // Очищаем input
    }
},

    renderPhotos() {
        const container = document.getElementById('photosContainer');
        if (!container) return;

        // Оставляем только кнопку добавления фото, удаляем старые миниатюры
        const uploadBtn = container.querySelector('.photo-upload-btn');
        container.innerHTML = '';
        if (uploadBtn) container.appendChild(uploadBtn);

        if (!this.newProperty.photos || this.newProperty.photos.length === 0) return;

        // Отрисовываем каждое фото
        this.newProperty.photos.forEach((photoUrl, index) => {
            const photoDiv = document.createElement('div');
            photoDiv.className = 'photo-item';
            // Включаем перетаскивание
            photoDiv.draggable = true;
            // Запоминаем индекс
            photoDiv.dataset.index = index;
            
            photoDiv.innerHTML = `
                <img src="${photoUrl}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 12px; cursor: grab;">
                <button class="delete-photo" onclick="mainApp.removePhoto(${index})" title="Удалить">
                    <i class="fas fa-times"></i>
                </button>
            `;

            // Добавляем обработчики для Drag-and-Drop
            photoDiv.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', index);
                photoDiv.style.opacity = '0.5';
            });

            photoDiv.addEventListener('dragend', () => {
                photoDiv.style.opacity = '1';
            });

            photoDiv.addEventListener('dragover', (e) => {
                e.preventDefault(); // Разрешаем бросок
                photoDiv.style.border = '2px dashed #ff9800'; // Подсветка
            });

            photoDiv.addEventListener('dragleave', () => {
                photoDiv.style.border = 'none';
            });

            photoDiv.addEventListener('drop', (e) => {
                e.preventDefault();
                photoDiv.style.border = 'none';
                
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                const toIndex = index;

                if (fromIndex !== toIndex) {
                    // Меняем фото местами в массиве
                    const movedPhoto = this.newProperty.photos.splice(fromIndex, 1)[0];
                    this.newProperty.photos.splice(toIndex, 0, movedPhoto);
                    
                    // Перерисовываем, чтобы сохранить новый порядок
                    this.renderPhotos();
                }
            });

            // Добавляем в контейнер (перед кнопкой добавления)
            if (uploadBtn) {
                container.insertBefore(photoDiv, uploadBtn);
            } else {
                container.appendChild(photoDiv);
            }
        });
    },

async deletePhoto(index) {
    this.newProperty.photos.splice(index, 1);
    this.renderPhotos();
    this.showNotification('Фото удалено', 'info');
},

// ЗАМЕНИТЕ МЕТОД publishProperty НА ЭТОТ:



// ЗАМЕНИТЕ МЕТОД saveAsDraft НА ЭТОТ:

async saveAsDraft() {
    const phoneInput = document.getElementById('phoneInput')?.value.trim();
    const phoneDigits = phoneInput?.replace(/\D/g, '') || '';
    
    if (phoneDigits.length === 10) {
        this.newProperty.phone = `+7${phoneDigits}`;
    }
    
    this.newProperty.status = 'draft';
    
    console.log('📝 Сохранение черновика, фото:', this.newProperty.photos.length);

    try {
        let response;
        if (this.currentDraftId) {
            response = await fetch(`/api/properties/${this.currentDraftId}`, {
                method: 'PUT',
                headers: window.authManager?.getAuthHeaders() || {},
                body: JSON.stringify(this.newProperty)
            });
        } else {
            // Отправляем данные напрямую в Supabase
        console.log('📤 Отправка данных (упрощённый набор):', propertyData);
        
        // Добавляем ID риелтора (текущего пользователя)
        propertyData.realtor_id = this.currentUser ? this.currentUser.id : null;

        const { data, error } = await window.supabaseClient
            .from('properties')
            .insert([propertyData])
            .select();

        if (error) {
            console.error('❌ Ошибка БД:', error);
            this.showNotification('Ошибка при сохранении: ' + error.message, 'error');
            return;
        }

        // Если успешно — показываем сообщение
        this.showNotification('Объявление успешно опубликовано!', 'success');
        
        // Закрываем модалку и обновляем главную
        this.closeModal();
        this.loadMainPage();
        }
        
        const result = await response.json();
        
        if (result.success) {
            this.showNotification('✅ Черновик сохранён!', 'success');
            this.hideModal('step5Modal');
            setTimeout(() => {
                this.loadMyDrafts();
            }, 1000);
        } else {
            this.showNotification('Ошибка: ' + result.error, 'error');
        }
    } catch (error) {
        console.error('❌ Ошибка:', error);
        this.showNotification('Ошибка сети при сохранении черновика', 'error');
    }
},

    validatePhoneInput(input) {
        let value = input.value.replace(/\D/g, '');
        if (value.length > 10) value = value.slice(0, 10);
        if (value.length) {
            let formatted = value;
            if (value.length <= 3) formatted = `(${value}`;
            else if (value.length <= 6) formatted = `(${value.slice(0,3)}) ${value.slice(3)}`;
            else if (value.length <= 8) formatted = `(${value.slice(0,3)}) ${value.slice(3,6)}-${value.slice(6)}`;
            else formatted = `(${value.slice(0,3)}) ${value.slice(3,6)}-${value.slice(6,8)}-${value.slice(8)}`;
            input.value = formatted;
        } else input.value = '';
    },

    showNotification(message, type = 'info') {
        const oldNotifications = document.querySelectorAll('.notification-toast');
        oldNotifications.forEach(n => n.remove());
        
        const notification = document.createElement('div');
        notification.className = `notification-toast notification-${type}`;
        
        let icon = '';
        if (type === 'success') icon = '✓';
        if (type === 'error') icon = '✗';
        if (type === 'info') icon = 'ℹ';
        
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${icon}</span>
                <span class="notification-message">${message}</span>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => notification.classList.add('show'), 10);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    },

            async publishProperty() {
        console.log('📝 Публикация объявления');
        
        // 1. Проверка заполнения обязательных полей
        if (!this.newProperty.address || !this.newProperty.price || !this.newProperty.property_type) {
            this.showNotification('Заполните обязательные поля (Тип, Адрес, Цена)', 'error');
            return;
        }

        try {
            // 2. Формируем объект с данными (общий для создания и обновления)
            const propertyData = {
                property_type: this.newProperty.property_type,
                address: this.newProperty.address,
                area: this.newProperty.area || null,
                price: this.newProperty.price,
                discount_price: this.newProperty.discount_price || null,
                phone: this.newProperty.phone || null,
                status: 'active', 
                description: this.newProperty.description || '',
                photos: this.newProperty.photos || [],
                coordinates: this.newProperty.coordinates || null,
                rooms: this.newProperty.rooms || null,
                floor: this.newProperty.floor || null,
                total_floors: this.newProperty.total_floors || null,
                kitchen_area: this.newProperty.kitchen_area || null,
                cadastral_number: this.newProperty.cadastral_number || null,
                elevator: this.newProperty.elevator || null
            };

            // ==========================================
            // РЕЖИМ РЕДАКТИРОВАНИЯ (ОБНОВЛЯЕМ СТАРОЕ)
            // ==========================================
            if (this.editingPropertyId) {
                console.log('📤 Обновление существующего объявления ID:', this.editingPropertyId);

                const { error } = await window.supabaseClient
                    .from('properties')
                    .update(propertyData)
                    .eq('id', this.editingPropertyId)
                    .eq('realtor_id', this.currentUser.id); // Защита: только своё

                if (error) throw error;

                this.showNotification('Объявление успешно обновлено!', 'success');
                this.editingPropertyId = null; // Сбрасываем режим редактирования

            } 
            // ==========================================
            // РЕЖИМ СОЗДАНИЯ (СОЗДАЕМ НОВОЕ)
            // ==========================================
            else {
                console.log('📤 Создание нового объявления');
                
                propertyData.realtor_id = this.currentUser ? this.currentUser.id : null;

                const { data, error } = await window.supabaseClient
                    .from('properties')
                    .insert([propertyData])
                    .select();

                if (error) throw error;
                
                this.showNotification('Объявление успешно опубликовано!', 'success');
            }

            // ==========================================
            // ОЧИСТКА И ЗАКРЫТИЕ ОКОН (ОБЩЕЕ ДЛЯ ДВУХ РЕЖИМОВ)
            // ==========================================
            // Очищаем форму
            this.newProperty = {
                photos: [],
                address: '',
                price: '',
                area: '',
                description: ''
            };
            
            // Принудительно закрываем все модальные окна шагов
            ['step1Modal', 'step2Modal', 'step3Modal', 'step4Modal', 'step5Modal'].forEach(id => {
                const m = document.getElementById(id);
                if (m) m.style.display = 'none';
            });

            // Перезагружаем главную страницу через полсекунды
            setTimeout(() => {
                this.loadMainPage();
            }, 500);

        } catch (err) {
            console.error('❌ Критическая ошибка при публикации:', err);
            this.showNotification('Ошибка при сохранении: ' + err.message, 'error');
        }
    },

    async saveAsDraft() {
        const phoneInput = document.getElementById('phoneInput')?.value.trim();
        const phoneDigits = phoneInput?.replace(/\D/g, '') || '';
        
        if (phoneDigits.length === 10) {
            this.newProperty.phone = `+7${phoneDigits}`;
        }
        
        this.newProperty.status = 'draft';

        try {
            if (this.currentDraftId) {
                await this.updateProperty(this.currentDraftId, this.newProperty);
                this.showNotification('Черновик обновлён!', 'success');
            } else {
                await this.createProperty(this.newProperty);
                this.showNotification('Черновик сохранён!', 'success');
            }
            
            this.hideModal('step5Modal');
            this.loadMyDrafts();
        } catch (error) {
            this.showNotification('Ошибка: ' + error.message, 'error');
        }
    },

        async createProperty(propertyData) {
        if (!this.currentUser || !this.currentUser.id) {
            throw new Error('Пользователь не авторизован');
        }

        // Отправляем данные напрямую в Supabase
        const { data, error } = await window.supabaseClient
            .from('properties')
            .insert([{
                ...propertyData,
                realtor_id: this.currentUser.id // Привязываем к текущему риелтору
            }])
            .select();

        if (error) {
            console.error('Ошибка Supabase при создании:', error);
            throw new Error(error.message);
        }

        return data[0]; // Возвращаем созданное объявление
    },

            async updateProperty(id, propertyData) {
        try {
            console.log(`📤 Обновление объявления ID: ${id}`);

            // Обновляем данные в Supabase по ID
            const { data, error } = await window.supabaseClient
                .from('properties')
                .update({
                    ...propertyData,
                    updated_at: new Date().toISOString()
                })
                .eq('id', id)
                .eq('realtor_id', this.currentUser.id) // Меняем только своё
                .select();

            if (error) {
                console.error('❌ Ошибка Supabase при обновлении:', error);
                throw new Error(error.message);
            }

            console.log('✅ Объявление успешно обновлено:', data);
            
            // Закрываем модалку
            const modal = document.getElementById('editModal');
            if (modal) modal.style.display = 'none';
            
            // Перезагружаем главную страницу
            this.loadMainPage();

        } catch (error) {
            console.error('Ошибка обновления:', error);
            alert('Ошибка при обновлении объявления: ' + error.message);
        }
    },

        async deleteProperty(id) {
        if (!this.currentUser || !this.currentUser.id) {
            throw new Error('Пользователь не авторизован');
        }

        const { data, error } = await window.supabaseClient
            .from('properties')
            .delete()
            .eq('id', id)
            .eq('realtor_id', this.currentUser.id); // Удаляем только своё

        if (error) {
            console.error('Ошибка Supabase при удалении:', error);
            throw new Error(error.message);
        }

        return true;
    },

            async editProperty(id) {
        try {
            console.log(`📥 Загрузка объявления для редактирования (ID: ${id})...`);
            
            // 1. Загружаем данные из базы
            const { data: property, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('id', id)
                .single();

            if (error || !property) {
                console.error('Ошибка загрузки:', error);
                alert('Не удалось загрузить объявление');
                return;
            }

            // 2. Запоминаем, что мы редактируем, а не создаем новое
            this.editingPropertyId = property.id;
            
            // 3. Заполняем объект newProperty данными из базы
            this.newProperty = {
                ...property,
                photos: property.photos || []
            };

            // 4. Открываем первый шаг (выбор типа недвижимости)
            // Убираем подсветку со всех кнопок и подсвечиваем нужную
            document.querySelectorAll('.property-type-btn').forEach(btn => btn.classList.remove('active'));
            const typeBtn = document.querySelector(`.property-type-btn[onclick*="'${property.property_type}'"]`);
            if (typeBtn) typeBtn.classList.add('active');

            // Открываем модалку шага 1
            document.getElementById('step1Modal').style.display = 'flex';

            console.log('✅ Режим редактирования активирован для ID:', property.id);

        } catch (error) {
            console.error('Ошибка:', error);
            alert('Произошла ошибка при загрузке');
        }
    },
            async editProperty(id) {
        try {
            console.log(`📥 Загрузка объявления для редактирования (ID: ${id})...`);

            // 1. Загружаем данные из базы
            const { data: property, error } = await window.supabaseClient
                .from('properties')
                .select('*')
                .eq('id', id)
                .single();

            if (error || !property) {
                console.error('Ошибка загрузки:', error);
                alert('Не удалось загрузить объявление');
                return;
            }

            // 2. Запоминаем ID, чтобы при сохранении ОБНОВИТЬ, а не создать новое
            this.editingPropertyId = property.id;
            
            // 3. Заполняем объект newProperty данными из базы
            this.newProperty = {
                ...property,
                photos: property.photos || []
            };

            // 4. Открываем первый шаг (выбор типа недвижимости)
            // Убираем подсветку со всех кнопок и подсвечиваем нужную
            document.querySelectorAll('.property-type-btn').forEach(btn => btn.classList.remove('active'));
            const typeBtn = document.querySelector(`.property-type-btn[onclick*="'${property.property_type}'"]`);
            if (typeBtn) typeBtn.classList.add('active');

            // Открываем модалку шага 1
            const step1 = document.getElementById('step1Modal');
            if (step1) step1.style.display = 'flex';

            console.log('✅ Режим редактирования активирован для ID:', property.id);

        } catch (error) {
            console.error('Ошибка:', error);
            alert('Произошла ошибка при загрузке');
        }
    },
    async editDraft(id) {
        this.currentDraftId = id;
        this.currentEditId = null;
        await this.editProperty(id);
    },

        async publishDraft(id) {
        try {
            if (!this.currentUser || !this.currentUser.id) {
                throw new Error('Пользователь не авторизован');
            }

            console.log(`📤 Публикация черновика с ID: ${id}`);

            // Отправляем запрос в Supabase: обновляем статус только для своего объявления
            const { data, error } = await window.supabaseClient
                .from('properties')
                .update({ status: 'active' })
                .eq('id', id)
                .eq('realtor_id', this.currentUser.id) // Защита: только свои
                .select();

            if (error) {
                console.error('❌ Ошибка Supabase при публикации черновика:', error);
                alert('Ошибка при публикации: ' + error.message);
                return;
            }

            console.log('✅ Черновик успешно опубликован:', data);
            
            // Показываем уведомление и обновляем список
            if (this.showNotification) {
                this.showNotification('Объявление успешно опубликовано!', 'success');
            }
            
            // Перезагружаем список черновиков или главную страницу
            if (typeof this.loadMyDrafts === 'function') {
                this.loadMyDrafts();
            } else {
                this.loadMainPage();
            }

        } catch (error) {
            console.error('❌ Критическая ошибка при публикации черновика:', error);
            alert('Ошибка сети: ' + error.message);
        }
    },
    // ==================== СЛАЙДЕР ====================
    calculateItemsPerSlide() {
        const wrapper = document.getElementById('sliderWrapper');
        if (!wrapper) return;
        const width = wrapper.offsetWidth;
        this.itemsPerSlide = width < 768 ? 1 : (width < 1024 ? 2 : 3);
    },

    updateSliderPosition() {
        const track = document.getElementById('sliderTrack');
        if (!track || !this.sliderItems.length) return;
        const cardWidth = 320 + 25;
        track.style.transform = `translateX(-${this.currentSlide * cardWidth}px)`;
    },

    updateSliderButtonsVisibility() {
        const leftBtn = document.getElementById('sliderLeftBtn');
        const rightBtn = document.getElementById('sliderRightBtn');
        if (!leftBtn || !rightBtn) return;
        
        if (this.sliderItems.length <= this.itemsPerSlide) {
            leftBtn.classList.add('slider-btn-hidden');
            rightBtn.classList.add('slider-btn-hidden');
        } else {
            leftBtn.classList.remove('slider-btn-hidden');
            rightBtn.classList.remove('slider-btn-hidden');
            leftBtn.classList.toggle('visible', this.currentSlide > 0);
            rightBtn.classList.toggle('visible', this.currentSlide < this.sliderItems.length - this.itemsPerSlide);
        }
    },

    slideEnhanced(direction) {
        if (!this.sliderItems.length) return;
        const newSlide = this.currentSlide + direction;
        const maxSlide = Math.max(0, this.sliderItems.length - this.itemsPerSlide);
        
        if (newSlide >= 0 && newSlide <= maxSlide) {
            this.currentSlide = newSlide;
            this.updateSliderPosition();
            this.updateSliderButtonsVisibility();
        }
    },

    // ==================== МОБИЛЬНЫЕ МЕТОДЫ ====================
   // main.js - заменить метод setupMobileSearch

setupMobileSearch() {
    const searchInput = document.getElementById('mobileSearchInput');
    const searchBtn = document.getElementById('mobileSearchButton');
    
    if (searchBtn) {
        searchBtn.onclick = () => {
            const query = searchInput.value.trim();
            if (query) {
                // Переносим на новую страницу поиска
                this.loadMobileSearchPage(query);
                // Очищаем поле ввода
                searchInput.value = '';
            }
        };
    }
    
    if (searchInput) {
        searchInput.onkeypress = (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    this.loadMobileSearchPage(query);
                    searchInput.value = '';
                }
            }
        };
    }
},

// main.js - заменить метод loadMobileSearchPage

loadMobileSearchPage(query) {
    const html = `
        <div class="mobile-search-page">
            <div class="mobile-search-header">
                <button class="mobile-search-back" onclick="mainApp.loadMainPage()">
                    <i class="fas fa-arrow-left"></i>
                </button>
                <div class="mobile-search-title">Результаты поиска</div>
            </div>
            
            <div id="mobileSearchResultsPage" class="mobile-search-results-page">
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>Поиск...</p>
                </div>
            </div>
        </div>
    `;
    
    document.getElementById('app-content').innerHTML = html;
    this.executeMobileSearch(query);
},

// main.js - заменить метод executeMobileSearch

async executeMobileSearch(query) {
    const resultsContainer = document.getElementById('mobileSearchResultsPage');
    if (!resultsContainer) return;
    
    try {
       const { data: properties, error } = await window.supabaseClient
            .from('properties')
            .select('*')
            .eq('status', 'active');
        if (error) throw error;
        
        const queryLower = query.toLowerCase();
        const filtered = properties.filter(prop => {
            if (!prop.address) return false;
            return prop.address.toLowerCase().startsWith(queryLower);
        });
        
        if (filtered.length === 0) {
            resultsContainer.innerHTML = `
                <div style="text-align: center; padding: 60px 20px;">
                    <i class="fas fa-search fa-3x" style="color: #cbd5e0; margin-bottom: 20px;"></i>
                    <h3 style="color: #1a202c;">Объявлений не найдено</h3>
                    <p style="color: #718096;">Попробуйте изменить запрос</p>
                </div>
            `;
            return;
        }
        
        resultsContainer.innerHTML = `
            <div class="search-results-header">
                <span>Найдено: ${filtered.length} ${this.getDeclension(filtered.length, 'объявление', 'объявления', 'объявлений')}</span>
            </div>
            <div class="mobile-search-grid">
                ${filtered.map(prop => this.createMobileSearchCard(prop)).join('')}
            </div>
        `;
        
    } catch (error) {
        resultsContainer.innerHTML = '<div style="text-align: center; padding: 40px;">Ошибка загрузки</div>';
    }
},
    createMobileSearchCard(property) {
        const displayPrice = property.discount_price || property.price;
        const hasDiscount = property.discount_price && property.discount_price < property.price;
        
        return `
            <div class="mobile-search-card" onclick="mainApp.showPropertyDetail(${property.id})">
                <div class="mobile-search-card-image">
                    ${property.photos && property.photos[0] ? 
                        `<img src="${property.photos[0]}" alt="">` : 
                        '<i class="fas fa-home"></i>'
                    }
                </div>
                <div class="mobile-search-card-info">
                    <div class="mobile-search-card-address">${this.escapeHtml(property.address || 'Адрес не указан')}</div>
                    <div class="mobile-search-card-price">
                        ${hasDiscount ? 
                            `<span class="old-price">${this.formatPrice(property.price)} ₽</span>
                             <span class="current-price">${this.formatPrice(displayPrice)} ₽</span>` : 
                            `${this.formatPrice(displayPrice)} ₽`
                        }
                    </div>
                </div>
            </div>
        `;
    },
injectMobileDetailNav(propertyId) {
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) return;
    
    // Сохраняем ID текущего объявления
    this.currentPropertyId = propertyId;
    
    const oldNav = document.querySelector('.mobile-detail-nav');
    if (oldNav) oldNav.remove();
    
    const navHtml = `
        <div class="mobile-detail-nav">
            <button class="mobile-detail-nav-btn" id="mobileBackToMainBtn">
                <i class="fas fa-arrow-left"></i>
            </button>
            <button class="mobile-detail-nav-btn" id="mobileShareBtn">
                <i class="fas fa-share-alt"></i>
            </button>
        </div>
    `;
    
    const sliderContainer = document.querySelector('.detail-slider-container-large');
    if (sliderContainer) {
        sliderContainer.style.position = 'relative';
        sliderContainer.insertAdjacentHTML('afterbegin', navHtml);
    } else {
        document.body.insertAdjacentHTML('afterbegin', navHtml);
    }
    
    // Стрелка назад - выход на главную
    document.getElementById('mobileBackToMainBtn')?.addEventListener('click', () => {
        this.loadMainPage();
        this.removeMobileDetailElements();
    });
    
    // Кнопка поделиться - вызывает нативное меню
    document.getElementById('mobileShareBtn')?.addEventListener('click', () => {
        this.shareProperty();
    });
},



// main.js - добавить метод для обновления счетчика


// main.js - добавить метод для плавного свайпа с замедлением





// Обновляем метод удаления элементов
// main.js - заменить метод removeMobileDetailElements

removeMobileDetailElements() {
    // Удаляем шапку
    const header = document.querySelector('.mobile-detail-header');
    if (header) header.remove();

    // Удаляем старую навигацию если есть
    const mobileNav = document.querySelector('.mobile-detail-nav');
    if (mobileNav) mobileNav.remove();
    
    const shareModal = document.getElementById('shareModal');
    if (shareModal) shareModal.style.display = 'none';
    
    // Восстанавливаем мобильный хедер и поиск
    const mobileHeader = document.getElementById('mobileHeader');
    const mobileSearch = document.getElementById('mobileSearchContainer');
    if (mobileHeader) mobileHeader.style.display = 'flex';
    if (mobileSearch) mobileSearch.style.display = 'block';
},

// main.js - заменить метод injectMobilePriceBlock

injectMobilePriceBlock(property) {
    const isMobile = window.innerWidth <= 768;
    if (!isMobile) return;
    
    const oldBlock = document.querySelector('.mobile-price-block');
    if (oldBlock) oldBlock.remove();
    
    const displayPrice = property.discount_price || property.price;
    const hasDiscount = property.discount_price && property.discount_price < property.price;
    const pricePerMeter = property.area ? Math.round(displayPrice / property.area) : null;
    
    const priceHtml = `
        <div class="mobile-price-block">
            <div class="mobile-price">
                ${this.formatPrice(displayPrice)} ₽
                ${hasDiscount ? `<span class="mobile-price-old">${this.formatPrice(property.price)} ₽</span>` : ''}
            </div>
            ${pricePerMeter ? `<div class="mobile-price-per-meter">Цена за м²: ${this.formatPrice(pricePerMeter)} ₽</div>` : ''}
        </div>
    `;
    
    // Вставляем цену после слайдера
    const sliderContainer = document.querySelector('.detail-slider-container-large');
    if (sliderContainer) {
        sliderContainer.insertAdjacentHTML('afterend', priceHtml);
    } else {
        const leftColumn = document.querySelector('.property-detail-left');
        if (leftColumn) {
            leftColumn.insertAdjacentHTML('afterbegin', priceHtml);
        }
    }
},
    // ==================== ВСПОМОГАТЕЛЬНЫЕ ====================
    getTypeText(type) {
        const types = {
            'land': 'Земельный участок',
            'house': 'Дом',
            'apartment': 'Квартира',
            'ons': 'ОНС',
            'dacha': 'Дача',
            'garage': 'Гараж'
        };
        return types[type] || type;
    },

    getRoomsText(rooms) {
        if (rooms === 'studio') return 'Студия';
        if (rooms === '1') return '1 комната';
        if (rooms === '2') return '2 комнаты';
        if (rooms === '3') return '3 комнаты';
        if (rooms === '4') return '4 комнаты';
        if (rooms === '5') return '5 и более';
        return rooms;
    },

    getWallMaterialText(material) {
        const materials = {
            'brick': 'Кирпич',
            'panel': 'Панель',
            'monolith': 'Монолит',
            'wood': 'Дерево',
            'block': 'Блоки'
        };
        return materials[material] || material;
    },

    getHeatingText(heating) {
        const heatings = {
            'central': 'Центральное',
            'gas': 'Газовое',
            'electric': 'Электрическое'
        };
        return heatings[heating] || heating;
    },

    getRepairText(repair) {
        const repairs = {
            'cosmetic': 'Косметический',
            'euro': 'Евроремонт',
            'none': 'Без ремонта'
        };
        return repairs[repair] || repair;
    },

    formatPrice(price) {
        if (!price) return '0';
        return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    },

    formatPhoneForDisplay(phone) {
        const clean = phone.replace(/\D/g, '');
        if (clean.length === 11) {
            return `+${clean[0]} (${clean.slice(1,4)}) ${clean.slice(4,7)}-${clean.slice(7,9)}-${clean.slice(9,11)}`;
        }
        return phone;
    },

    toggleDropdown(element) {
        const menu = element.nextElementSibling;
        if (menu && menu.classList.contains('custom-dropdown-menu')) {
            menu.classList.toggle('open');
            element.classList.toggle('open');
        }
    },

    selectDropdownOption(option, value) {
        const container = option.closest('.custom-dropdown-container');
        const select = container?.querySelector('.custom-dropdown-select');
        const selectedText = select?.querySelector('.selected-text');
        
        if (selectedText) {
            selectedText.textContent = option.querySelector('span').textContent;
        }
        
        container?.querySelectorAll('.custom-dropdown-option').forEach(opt => opt.classList.remove('selected'));
        option.classList.add('selected');
        option.setAttribute('data-value', value);
        
        const menu = container?.querySelector('.custom-dropdown-menu');
        if (menu) menu.classList.remove('open');
        if (select) select.classList.remove('open');
    },

    selectRoomsOption(option, value) {
        this.selectDropdownOption(option, value);
        this.newProperty.rooms = value;
    }
};

// Глобальные функции
window.mainApp = MainApp;
window.selectPropertyType = (type, element) => mainApp.selectPropertyType(type, element);
window.nextToStep2 = () => mainApp.nextToStep2();
window.prevToStep1 = () => mainApp.prevToStep1();
window.nextToStep3 = () => mainApp.nextToStep3();
window.prevToStep2 = () => mainApp.prevToStep2();
window.nextToStep4 = () => mainApp.nextToStep4();
window.prevToStep3 = () => mainApp.prevToStep3();
window.nextToStep5 = () => mainApp.nextToStep5();
window.prevToStep4 = () => mainApp.prevToStep4();
window.closeModal = (id) => mainApp.hideModal(id);
window.toggleDropdown = (el) => mainApp.toggleDropdown(el);
window.selectDropdownOption = (opt, val) => mainApp.selectDropdownOption(opt, val);
window.selectRoomsOption = (opt, val) => mainApp.selectRoomsOption(opt, val);
window.formatPriceInput = (input) => mainApp.formatPriceInput(input);
window.validateDiscountPrice = () => mainApp.validateDiscountPrice();
window.calculateDiscountPercent = () => mainApp.calculateDiscountPercent();
window.handlePhotosUpload = (e) => mainApp.handlePhotosUpload(e);
window.deletePhoto = (idx) => mainApp.deletePhoto(idx);
window.validatePhoneInput = (input) => mainApp.validatePhoneInput(input);
window.publishProperty = () => mainApp.publishProperty();
window.saveAsDraftFinal = () => mainApp.saveAsDraft();
window.openAddressOnMap = (address, lat, lng) => mainApp.openAddressOnMap(address, lat, lng);

document.addEventListener('DOMContentLoaded', () => {
    window.mainApp.init();
});