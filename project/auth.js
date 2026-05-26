// Система авторизации и регистрации

document.addEventListener('DOMContentLoaded', function() {
    // Инициализация
    initAuthSystem();
    
    // Проверяем, если пользователь уже авторизован
    checkAuthStatus();
    
    // Инициализация форм входа/регистрации если они есть на странице
    if (document.getElementById('loginForm')) {
        initLoginForm();
    }
    
    if (document.getElementById('registerForm')) {
        initRegisterForm();
    }
    
    // Инициализация кнопки выхода
    if (document.getElementById('logoutBtn')) {
        initLogoutButton();
    }
    
    // Инициализация переключения видимости пароля
    initPasswordToggle();
});

// Проверка статуса авторизации
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    // Если на странице dashboard и пользователь не авторизован - перенаправляем на страницу входа
    if (window.location.pathname.includes('dashboard.html') && !isLoggedIn) {
        window.location.href = 'login.html';
    }
    
    // Если на странице входа/регистрации и пользователь авторизован - перенаправляем на dashboard
    if ((window.location.pathname.includes('login.html') || 
         window.location.pathname.includes('register.html')) && 
        isLoggedIn) {
        window.location.href = 'dashboard.html';
    }
    
    // Обновляем информацию о пользователе на dashboard
    if (currentUser && document.getElementById('userName')) {
        document.getElementById('userName').textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        document.getElementById('userEmail').textContent = currentUser.email;
    }
}

// Инициализация формы входа
function initLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        
        // Получаем пользователей из localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        // Ищем пользователя
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            // Сохраняем информацию о входе
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('currentUser', JSON.stringify(user));
            
            // Показываем сообщение об успехе
            showMessage('Успешный вход! Перенаправление...', 'success');
            
            // Перенаправляем на dashboard через 1 секунду
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showMessage('Неверный email или пароль', 'error');
        }
    });
}

// Инициализация формы регистрации
function initRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    
    // Валидация пароля в реальном времени
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            validatePasswordStrength(this.value);
        });
    }
    
    // Проверка совпадения паролей
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', function() {
            if (this.value !== passwordInput.value) {
                this.style.borderColor = 'var(--danger-color)';
            } else {
                this.style.borderColor = '';
            }
        });
    }
    
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const firstName = document.getElementById('firstName').value.trim();
        const lastName = document.getElementById('lastName').value.trim();
        const email = document.getElementById('email').value.trim();
        const company = document.getElementById('company').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const terms = document.querySelector('input[name="terms"]').checked;
        
        // Валидация
        if (!firstName || !lastName || !email || !password) {
            showMessage('Пожалуйста, заполните все обязательные поля', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showMessage('Пароли не совпадают', 'error');
            return;
        }
        
        if (!terms) {
            showMessage('Необходимо согласиться с условиями использования', 'error');
            return;
        }
        
        // Проверяем, существует ли уже пользователь с таким email
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const userExists = users.some(u => u.email === email);
        
        if (userExists) {
            showMessage('Пользователь с таким email уже зарегистрирован', 'error');
            return;
        }
        
        // Создаем нового пользователя
        const newUser = {
            id: Date.now(),
            firstName,
            lastName,
            email,
            company,
            password,
            registrationDate: new Date().toISOString()
        };
        
        // Добавляем пользователя в базу
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Автоматически логиним пользователя
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('currentUser', JSON.stringify(newUser));
        
        // Добавляем демо-данные для нового пользователя
        initializeDemoData(newUser.id);
        
        showMessage('Регистрация успешна! Добро пожаловать!', 'success');
        
        // Перенаправляем на dashboard через 1.5 секунды
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    });
}

// Инициализация демо-данных для нового пользователя
function initializeDemoData(userId) {
    // Демо-клиенты
    const demoClients = [
        {
            id: 1,
            userId: userId,
            name: "Иван Сидоров",
            company: "ТехноПрофи",
            email: "ivan@technoprofi.ru",
            phone: "+7 (912) 345-67-89",
            status: "active",
            lastContact: "2023-10-15",
            notes: "Заинтересован в обновлении CRM системы"
        },
        {
            id: 2,
            userId: userId,
            name: "Мария Иванова",
            company: "МаркетГуру",
            email: "maria@marketguru.ru",
            phone: "+7 (923) 456-78-90",
            status: "lead",
            lastContact: "2023-10-12",
            notes: "Требуется демонстрация продукта"
        },
        {
            id: 3,
            userId: userId,
            name: "Алексей Петров",
            company: "БизнесРешения",
            email: "alexey@bizsol.ru",
            phone: "+7 (934) 567-89-01",
            status: "vip",
            lastContact: "2023-10-10",
            notes: "Ключевой клиент, постоянный заказчик"
        }
    ];
    
    // Демо-задачи
    const demoTasks = [
        {
            id: 1,
            userId: userId,
            title: "Позвонить Ивану Сидорову",
            description: "Обсудить обновление CRM системы",
            dueDate: "2023-10-20",
            priority: "high",
            completed: false
        },
        {
            id: 2,
            userId: userId,
            title: "Подготовить коммерческое предложение",
            description: "Для компании МаркетГуру",
            dueDate: "2023-10-18",
            priority: "medium",
            completed: false
        },
        {
            id: 3,
            userId: userId,
            title: "Отправить договор",
            description: "Алексею Петрову на подпись",
            dueDate: "2023-10-16",
            priority: "high",
            completed: false
        }
    ];
    
    localStorage.setItem(`clients_${userId}`, JSON.stringify(demoClients));
    localStorage.setItem(`tasks_${userId}`, JSON.stringify(demoTasks));
    
    // Инициализируем счетчики
    const stats = {
        totalClients: 3,
        activeDeals: 5,
        conversionRate: 68,
        monthlyRevenue: 1200000
    };
    
    localStorage.setItem(`stats_${userId}`, JSON.stringify(stats));
}

// Инициализация кнопки выхода
function initLogoutButton() {
    const logoutBtn = document.getElementById('logoutBtn');
    
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
        showMessage('Вы вышли из системы', 'info');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    });
}

// Инициализация переключения видимости пароля
function initPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.password-toggle');
    
    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const passwordInput = this.parentElement.querySelector('input');
            const icon = this.querySelector('i');
            
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                passwordInput.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        });
    });
}

// Валидация сложности пароля
function validatePasswordStrength(password) {
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text span');
    
    if (!strengthBar || !strengthText) return;
    
    let strength = 0;
    let color = '#f72585'; // Красный по умолчанию
    let text = 'слабый';
    
    // Проверка длины
    if (password.length >= 8) strength += 25;
    
    // Проверка на наличие цифр
    if (/\d/.test(password)) strength += 25;
    
    // Проверка на наличие строчных букв
    if (/[a-zа-я]/.test(password)) strength += 25;
    
    // Проверка на наличие заглавных букв
    if (/[A-ZА-Я]/.test(password)) strength += 25;
    
    // Определение уровня сложности
    if (strength >= 75) {
        color = '#4cc9f0'; // Синий
        text = 'сильный';
    } else if (strength >= 50) {
        color = '#f8961e'; // Оранжевый
        text = 'средний';
    }
    
    strengthBar.style.width = `${strength}%`;
    strengthBar.style.backgroundColor = color;
    strengthText.textContent = text;
    strengthText.style.color = color;
}

// Показать сообщение
function showMessage(message, type = 'info') {
    // Удаляем предыдущие сообщения
    const existingMessage = document.querySelector('.message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Создаем новое сообщение
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    
    // Добавляем стили
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: var(--border-radius);
        color: white;
        font-weight: 500;
        z-index: 9999;
        box-shadow: var(--box-shadow);
        animation: slideIn 0.3s ease;
    `;
    
    if (type === 'success') {
        messageDiv.style.backgroundColor = '#4cc9f0';
    } else if (type === 'error') {
        messageDiv.style.backgroundColor = '#f72585';
    } else {
        messageDiv.style.backgroundColor = '#4361ee';
    }
    
    document.body.appendChild(messageDiv);
    
    // Удаляем сообщение через 3 секунды
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.remove();
                }
            }, 300);
        }
    }, 3000);
}

// Инициализация всей системы авторизации
function initAuthSystem() {
    // Добавляем стили для сообщений
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
        
        .message {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 9999;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            animation: slideIn 0.3s ease;
        }
        
        .message-success {
            background-color: #4cc9f0;
        }
        
        .message-error {
            background-color: #f72585;
        }
        
        .message-info {
            background-color: #4361ee;
        }
    `;
    
    document.head.appendChild(style);
}