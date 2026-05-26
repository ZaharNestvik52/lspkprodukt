// Логика CRM-системы

document.addEventListener('DOMContentLoaded', function() {
    // Проверяем, что мы на странице dashboard
    if (!window.location.pathname.includes('dashboard.html')) {
        return;
    }
    
    // Инициализация CRM системы
    initCRM();
    
    // Загрузка данных пользователя
    loadUserData();
    
    // Инициализация модальных окон
    initModals();
    
    // Инициализация кликов по меню
    initMenuNavigation();
});

// Инициализация CRM системы
function initCRM() {
    // Загружаем клиентов
    loadClients();
    
    // Загружаем задачи
    loadTasks();
    
    // Загружаем статистику
    loadStats();
    
    // Инициализация поиска
    initSearch();
    
    // Инициализация уведомлений
    initNotifications();
}

// Загрузка данных пользователя
function loadUserData() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    return currentUser;
}

// Загрузка клиентов
function loadClients() {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const clients = JSON.parse(localStorage.getItem(`clients_${currentUser.id}`) || '[]');
    const clientsTableBody = document.getElementById('clientsTableBody');
    
    if (!clientsTableBody) return;
    
    // Очищаем таблицу
    clientsTableBody.innerHTML = '';
    
    // Отображаем клиентов
    clients.forEach(client => {
        const row = document.createElement('tr');
        
        // Определяем статус
        let statusClass = '';
        let statusText = '';
        
        switch (client.status) {
            case 'lead':
                statusClass = 'status-lead';
                statusText = 'Потенциальный';
                break;
            case 'active':
                statusClass = 'status-active';
                statusText = 'Активный';
                break;
            case 'inactive':
                statusClass = 'status-inactive';
                statusText = 'Неактивный';
                break;
            case 'vip':
                statusClass = 'status-vip';
                statusText = 'VIP';
                break;
            default:
                statusClass = 'status-lead';
                statusText = 'Потенциальный';
        }
        
        row.innerHTML = `
            <td>
                <div class="client-info">
                    <div class="client-avatar">
                        ${client.name.charAt(0)}
                    </div>
                    <div>
                        <strong>${client.name}</strong>
                        <small>Добавлен: ${formatDate(client.lastContact)}</small>
                    </div>
                </div>
            </td>
            <td>${client.company || '—'}</td>
            <td>${client.phone || '—'}</td>
            <td>${client.email}</td>
            <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn" title="Позвонить">
                        <i class="fas fa-phone"></i>
                    </button>
                    <button class="action-btn" title="Написать">
                        <i class="fas fa-envelope"></i>
                    </button>
                    <button class="action-btn" title="Редактировать">
                        <i class="fas fa-edit"></i>
                    </button>
                </div>
            </td>
        `;
        
        clientsTableBody.appendChild(row);
    });
}

// Загрузка задач
function loadTasks() {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    const tasksList = document.getElementById('tasksList');
    
    if (!tasksList) return;
    
    // Очищаем список задач
    tasksList.innerHTML = '';
    
    // Отображаем задачи
    tasks.forEach(task => {
        if (task.completed) return; // Показываем только активные задачи
        
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        
        // Определяем приоритет
        let priorityClass = '';
        let priorityText = '';
        
        switch (task.priority) {
            case 'high':
                priorityClass = 'priority-high';
                priorityText = 'Высокий';
                break;
            case 'medium':
                priorityClass = 'priority-medium';
                priorityText = 'Средний';
                break;
            case 'low':
                priorityClass = 'priority-low';
                priorityText = 'Низкий';
                break;
        }
        
        taskItem.innerHTML = `
            <div class="task-checkbox">
                <input type="checkbox" id="task-${task.id}" ${task.completed ? 'checked' : ''}>
                <label for="task-${task.id}"></label>
            </div>
            <div class="task-content">
                <h4>${task.title}</h4>
                <p>${task.description}</p>
                <div class="task-meta">
                    <span class="task-priority ${priorityClass}">
                        <i class="fas fa-flag"></i> ${priorityText}
                    </span>
                    <span class="task-date">
                        <i class="fas fa-calendar"></i> ${formatDate(task.dueDate)}
                    </span>
                </div>
            </div>
            <div class="task-actions">
                <button class="action-btn complete-task" data-task-id="${task.id}" title="Завершить">
                    <i class="fas fa-check"></i>
                </button>
                <button class="action-btn edit-task" data-task-id="${task.id}" title="Редактировать">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-task" data-task-id="${task.id}" title="Удалить">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        tasksList.appendChild(taskItem);
    });
    
    // Добавляем обработчики событий для задач
    initTaskHandlers();
}

// Загрузка статистики
function loadStats() {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const stats = JSON.parse(localStorage.getItem(`stats_${currentUser.id}`) || '{}');
    
    // Обновляем элементы статистики
    if (document.getElementById('totalClients')) {
        document.getElementById('totalClients').textContent = stats.totalClients || 0;
    }
    
    if (document.getElementById('activeDeals')) {
        document.getElementById('activeDeals').textContent = stats.activeDeals || 0;
    }
    
    if (document.getElementById('conversionRate')) {
        document.getElementById('conversionRate').textContent = `${stats.conversionRate || 0}%`;
    }
    
    if (document.getElementById('monthlyRevenue')) {
        document.getElementById('monthlyRevenue').textContent = formatCurrency(stats.monthlyRevenue || 0);
    }
}

// Инициализация модальных окон
function initModals() {
    // Модальное окно добавления клиента
    const addClientBtn = document.getElementById('addClientBtn');
    const addClientModal = document.getElementById('addClientModal');
    const saveClientBtn = document.getElementById('saveClientBtn');
    const closeButtons = document.querySelectorAll('.modal-close');
    
    if (addClientBtn && addClientModal) {
        addClientBtn.addEventListener('click', () => {
            addClientModal.style.display = 'flex';
        });
    }
    
    if (saveClientBtn) {
        saveClientBtn.addEventListener('click', saveNewClient);
    }
    
    // Закрытие модальных окон
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    // Закрытие по клику вне модального окна
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
    
    // Добавление задачи
    const addTaskBtn = document.getElementById('addTaskBtn');
    if (addTaskBtn) {
        addTaskBtn.addEventListener('click', addNewTask);
    }
}

// Сохранение нового клиента
function saveNewClient() {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const clientName = document.getElementById('clientName').value.trim();
    const clientCompany = document.getElementById('clientCompany').value.trim();
    const clientEmail = document.getElementById('clientEmail').value.trim();
    const clientPhone = document.getElementById('clientPhone').value.trim();
    const clientStatus = document.getElementById('clientStatus').value;
    const clientNotes = document.getElementById('clientNotes').value.trim();
    
    if (!clientName || !clientEmail) {
        showMessage('Пожалуйста, заполните обязательные поля', 'error');
        return;
    }
    
    // Получаем существующих клиентов
    const clients = JSON.parse(localStorage.getItem(`clients_${currentUser.id}`) || '[]');
    
    // Создаем нового клиента
    const newClient = {
        id: Date.now(),
        userId: currentUser.id,
        name: clientName,
        company: clientCompany || '',
        email: clientEmail,
        phone: clientPhone || '',
        status: clientStatus,
        notes: clientNotes || '',
        lastContact: new Date().toISOString().split('T')[0],
        createdAt: new Date().toISOString()
    };
    
    // Добавляем клиента
    clients.push(newClient);
    localStorage.setItem(`clients_${currentUser.id}`, JSON.stringify(clients));
    
    // Обновляем статистику
    updateStats('clients', 'increment');
    
    // Закрываем модальное окно
    document.getElementById('addClientModal').style.display = 'none';
    
    // Очищаем форму
    document.getElementById('addClientForm').reset();
    
    // Обновляем список клиентов
    loadClients();
    
    showMessage('Клиент успешно добавлен', 'success');
}

// Добавление новой задачи
function addNewTask() {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const title = prompt('Введите название задачи:');
    if (!title) return;
    
    const description = prompt('Введите описание задачи:') || '';
    const dueDate = prompt('Введите срок выполнения (ГГГГ-ММ-ДД):', 
                          new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    
    if (!dueDate) return;
    
    const priority = prompt('Приоритет (high, medium, low):', 'medium');
    
    // Получаем существующие задачи
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    
    // Создаем новую задачу
    const newTask = {
        id: Date.now(),
        userId: currentUser.id,
        title: title,
        description: description,
        dueDate: dueDate,
        priority: priority || 'medium',
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // Добавляем задачу
    tasks.push(newTask);
    localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(tasks));
    
    // Обновляем список задач
    loadTasks();
    
    showMessage('Задача успешно добавлена', 'success');
}

// Инициализация обработчиков событий для задач
function initTaskHandlers() {
    // Завершение задачи
    document.querySelectorAll('.complete-task').forEach(button => {
        button.addEventListener('click', function() {
            const taskId = parseInt(this.getAttribute('data-task-id'));
            completeTask(taskId);
        });
    });
    
    // Удаление задачи
    document.querySelectorAll('.delete-task').forEach(button => {
        button.addEventListener('click', function() {
            const taskId = parseInt(this.getAttribute('data-task-id'));
            if (confirm('Вы уверены, что хотите удалить эту задачу?')) {
                deleteTask(taskId);
            }
        });
    });
    
    // Чекбоксы задач
    document.querySelectorAll('.task-checkbox input').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const taskId = parseInt(this.id.replace('task-', ''));
            const completed = this.checked;
            toggleTaskCompletion(taskId, completed);
        });
    });
}

// Завершение задачи
function completeTask(taskId) {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = true;
        localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(tasks));
        loadTasks();
        showMessage('Задача завершена', 'success');
    }
}

// Переключение статуса задачи
function toggleTaskCompletion(taskId, completed) {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = completed;
        localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(tasks));
        
        if (completed) {
            setTimeout(() => {
                loadTasks();
            }, 500);
        }
    }
}

// Удаление задачи
function deleteTask(taskId) {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const tasks = JSON.parse(localStorage.getItem(`tasks_${currentUser.id}`) || '[]');
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    
    localStorage.setItem(`tasks_${currentUser.id}`, JSON.stringify(updatedTasks));
    loadTasks();
    
    showMessage('Задача удалена', 'info');
}

// Обновление статистики
function updateStats(type, operation) {
    const currentUser = loadUserData();
    if (!currentUser) return;
    
    const stats = JSON.parse(localStorage.getItem(`stats_${currentUser.id}`) || '{}');
    
    if (type === 'clients' && operation === 'increment') {
        stats.totalClients = (stats.totalClients || 0) + 1;
    }
    
    localStorage.setItem(`stats_${currentUser.id}`, JSON.stringify(stats));
    loadStats();
}

// Инициализация поиска
function initSearch() {
    const searchBox = document.querySelector('.search-box input');
    
    if (searchBox) {
        searchBox.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            
            // Здесь можно реализовать поиск по клиентам
            // Пока просто выделяем совпадения
            if (searchTerm.length > 0) {
                highlightSearchResults(searchTerm);
            }
        });
    }
}

// Выделение результатов поиска
function highlightSearchResults(searchTerm) {
    // Реализация поиска и выделения
    // В реальном проекте здесь будет более сложная логика
    console.log(`Поиск: ${searchTerm}`);
}

// Инициализация уведомлений
function initNotifications() {
    const notificationBtn = document.querySelector('.notification-btn');
    
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            showMessage('Уведомления пока в разработке', 'info');
        });
    }
}

// Инициализация навигации по меню
function initMenuNavigation() {
    const menuItems = document.querySelectorAll('.sidebar-nav a');
    
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            if (this.getAttribute('href').startsWith('#')) {
                e.preventDefault();
                
                // Убираем активный класс у всех пунктов
                menuItems.forEach(i => i.parentElement.classList.remove('active'));
                
                // Добавляем активный класс текущему пункту
                this.parentElement.classList.add('active');
                
                // Показываем сообщение
                const sectionName = this.querySelector('span').textContent;
                showMessage(`Раздел "${sectionName}" пока в разработке`, 'info');
            }
        });
    });
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '—';
    
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Форматирование валюты
function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(amount);
}