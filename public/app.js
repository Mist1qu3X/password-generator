// Фронтенд JavaScript для взаимодействия с API

// DOM элементы
const elements = {
    lengthSlider: document.getElementById('length'),
    lengthValue: document.getElementById('length-value'),
    uppercaseCheckbox: document.getElementById('uppercase'),
    numbersCheckbox: document.getElementById('numbers'),
    symbolsCheckbox: document.getElementById('symbols'),
    excludeSimilarCheckbox: document.getElementById('exclude-similar'),
    generateBtn: document.getElementById('generate-btn'),
    passwordOutput: document.getElementById('password-output'),
    copyBtn: document.getElementById('copy-btn'),
    validateInput: document.getElementById('validate-input'),
    validateBtn: document.getElementById('validate-btn'),
    validationResult: document.getElementById('validation-result'),
    getHistoryBtn: document.getElementById('get-history-btn'),
    clearHistoryBtn: document.getElementById('clear-history-btn'),
    historyList: document.getElementById('history-list'),
    bulkCountInput: document.getElementById('bulk-count'),
    bulkGenerateBtn: document.getElementById('bulk-generate-btn'),
    bulkResults: document.getElementById('bulk-results')
};

// Обновление отображения длины пароля
elements.lengthSlider.addEventListener('input', () => {
    elements.lengthValue.textContent = elements.lengthSlider.value;
});

// Генерация пароля
elements.generateBtn.addEventListener('click', async () => {
    try {
        const params = new URLSearchParams({
            length: elements.lengthSlider.value,
            uppercase: elements.uppercaseCheckbox.checked,
            numbers: elements.numbersCheckbox.checked,
            symbols: elements.symbolsCheckbox.checked,
            excludeSimilar: elements.excludeSimilarCheckbox.checked
        });

        const response = await fetch(`/api/passwords/generate?${params}`);
        const data = await response.json();

        if (data.success) {
            elements.passwordOutput.value = data.password;
            updatePasswordStrength(data.password);
            showNotification('Пароль успешно сгенерирован!', 'success');
            loadHistory();
        } else {
            showNotification(`Ошибка: ${data.message}`, 'error');
        }
    } catch (error) {
        showNotification('Ошибка при подключении к серверу', 'error');
        console.error('Ошибка:', error);
    }
});

// Копирование пароля в буфер обмена
elements.copyBtn.addEventListener('click', () => {
    if (!elements.passwordOutput.value) {
        showNotification('Нет пароля для копирования', 'warning');
        return;
    }

    navigator.clipboard.writeText(elements.passwordOutput.value)
        .then(() => showNotification('Пароль скопирован в буфер обмена!', 'success'))
        .catch(err => {
            console.error('Ошибка копирования:', err);
            showNotification('Не удалось скопировать пароль', 'error');
        });
});

// Валидация пароля
elements.validateBtn.addEventListener('click', async () => {
    const password = elements.validateInput.value.trim();
    
    if (!password) {
        showNotification('Введите пароль для проверки', 'warning');
        return;
    }

    try {
        const encodedPassword = encodeURIComponent(password);
        const response = await fetch(`/api/passwords/validate/${encodedPassword}`);
        const data = await response.json();

        if (data.success) {
            displayValidationResult(data);
        } else {
            showNotification(`Ошибка: ${data.message}`, 'error');
        }
    } catch (error) {
        showNotification('Ошибка при подключении к серверу', 'error');
        console.error('Ошибка:', error);
    }
});

// Загрузка истории паролей
elements.getHistoryBtn.addEventListener('click', loadHistory);

// Очистка истории паролей
elements.clearHistoryBtn.addEventListener('click', async () => {
    if (!confirm('Вы уверены, что хотите очистить историю паролей?')) {
        return;
    }

    try {
        const response = await fetch('/api/passwords/history', {
            method: 'DELETE'
        });
        const data = await response.json();

        if (data.success) {
            showNotification(data.message, 'success');
            elements.historyList.innerHTML = '<p class="empty">История пуста</p>';
        }
    } catch (error) {
        showNotification('Ошибка при подключении к серверу', 'error');
        console.error('Ошибка:', error);
    }
});

// Массовая генерация паролей
elements.bulkGenerateBtn.addEventListener('click', async () => {
    const count = parseInt(elements.bulkCountInput.value);
    
    if (count < 1 || count > 20) {
        showNotification('Количество паролей должно быть от 1 до 20', 'warning');
        return;
    }

    try {
        const response = await fetch('/api/passwords/bulk', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                count,
                length: elements.lengthSlider.value,
                uppercase: elements.uppercaseCheckbox.checked,
                numbers: elements.numbersCheckbox.checked,
                symbols: elements.symbolsCheckbox.checked
            })
        });

        const data = await response.json();

        if (data.success) {
            displayBulkResults(data);
            showNotification(`Сгенерировано ${count} паролей!`, 'success');
            loadHistory();
        } else {
            showNotification(`Ошибка: ${data.message}`, 'error');
        }
    } catch (error) {
        showNotification('Ошибка при подключении к серверу', 'error');
        console.error('Ошибка:', error);
    }
});

// Вспомогательные функции

// Обновление индикатора силы пароля
function updatePasswordStrength(password) {
    const strengthMeter = document.querySelector('.strength-meter');
    const strengthBar = document.querySelector('.strength-bar');
    const strengthText = document.querySelector('.strength-text');
    
    if (!password) {
        strengthMeter.className = 'strength-meter';
        strengthText.textContent = 'Сила пароля: -';
        return;
    }

    // Простая проверка силы на клиенте
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (password.length >= 16) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    let strengthClass, strengthLabel;
    if (score >= 6) {
        strengthClass = 'strength-very-strong';
        strengthLabel = 'Очень сильный';
    } else if (score >= 5) {
        strengthClass = 'strength-strong';
        strengthLabel = 'Сильный';
    } else if (score >= 3) {
        strengthClass = 'strength-medium';
        strengthLabel = 'Средний';
    } else {
        strengthClass = 'strength-weak';
        strengthLabel = 'Слабый';
    }

    strengthMeter.className = `strength-meter ${strengthClass}`;
    strengthText.textContent = `Сила пароля: ${strengthLabel}`;
}

// Отображение результата валидации
function displayValidationResult(data) {
    const strengthClass = data.strengthLevel.toLowerCase().replace(' ', '-');
    
    elements.validationResult.innerHTML = `
        <h3>Результат проверки:</h3>
        <div class="strength-meter ${strengthClass}">
            <div class="strength-bar"></div>
            <span class="strength-text">${data.strengthLevel} (оценка: ${data.score}/8)</span>
        </div>
        <div class="validation-details">
            <p><strong>Длина:</strong> ${data.length} символов</p>
            <p><strong>Заглавные буквы:</strong> ${data.hasUppercase ? '✓' : '✗'}</p>
            <p><strong>Строчные буквы:</strong> ${data.hasLowercase ? '✓' : '✗'}</p>
            <p><strong>Цифры:</strong> ${data.hasNumbers ? '✓' : '✗'}</p>
            <p><strong>Специальные символы:</strong> ${data.hasSymbols ? '✓' : '✗'}</p>
        </div>
        ${data.suggestions && data.suggestions.length > 0 ? `
            <div class="suggestions">
                <h4>Рекомендации:</h4>
                <ul>
                    ${data.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                </ul>
            </div>
        ` : ''}
    `;
}

// Загрузка истории паролей
async function loadHistory() {
    try {
        const response = await fetch('/api/passwords/history');
        const data = await response.json();

        if (data.success) {
            displayHistory(data.history);
        }
    } catch (error) {
        console.error('Ошибка загрузки истории:', error);
    }
}

// Отображение истории паролей
function displayHistory(history) {
    if (history.length === 0) {
        elements.historyList.innerHTML = '<p class="empty">История пуста</p>';
        return;
    }

    elements.historyList.innerHTML = history.map(item => `
        <div class="history-item">
            <div>
                <span class="password">${item.password}</span>
                <div class="details">
                    <small>Длина: ${item.length} | 
                    Верхний регистр: ${item.parameters.uppercase ? 'да' : 'нет'} | 
                    Цифры: ${item.parameters.numbers ? 'да' : 'нет'} | 
                    Символы: ${item.parameters.symbols ? 'да' : 'нет'}</small>
                </div>
            </div>
            <span class="time">${new Date(item.timestamp).toLocaleTimeString()}</span>
        </div>
    `).join('');
}

// Отображение результатов массовой генерации
function displayBulkResults(data) {
    elements.bulkResults.innerHTML = `
        <h3>Сгенерировано паролей: ${data.count}</h3>
        ${data.passwords.map((item, index) => `
            <div class="bulk-result-item">
                <span>${index + 1}. ${item.password}</span>
                <span class="strength-badge">Сила: ${item.strength}/8</span>
            </div>
        `).join('')}
    `;
}

// Показ уведомлений
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Анимация появления
    setTimeout(() => notification.style.opacity = '1', 10);
    
    // Удаление через 3 секунды
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Добавление стилей для уведомлений
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 1000;
        opacity: 0;
        transition: opacity 0.3s;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        max-width: 300px;
    }
    .notification-success {
        background: linear-gradient(135deg, #28a745 0%, #218838 100%);
    }
    .notification-error {
        background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
    }
    .notification-warning {
        background: linear-gradient(135deg, #ffc107 0%, #e0a800 100%);
    }
    .notification-info {
        background: linear-gradient(135deg, #17a2b8 0%, #138496 100%);
    }
`;
document.head.appendChild(notificationStyles);

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Генерируем начальный пароль
    elements.generateBtn.click();
    
    // Загружаем историю
    loadHistory();
    
    // Обновляем силу пароля при вводе
    elements.validateInput.addEventListener('input', () => {
        updatePasswordStrength(elements.validateInput.value);
    });
});