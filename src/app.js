const express = require('express');
const path = require('path');
const loggerMiddleware = require('./middleware/logger');
const passwordRoutes = require('./routes/passwords');

const app = express();

// Middleware для парсинга JSON и URL-encoded данных
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Пользовательский middleware для логирования
app.use(loggerMiddleware);

// Раздача статических файлов из папки public
app.use(express.static(path.join(__dirname, '../public')));

// Маршруты API
app.use('/api/passwords', passwordRoutes);

// Корневой маршрут
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Обработка 404 ошибки
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    message: `Запрошенный путь ${req.path} не существует`
  });
});

// Обработка ошибок сервера
app.use((err, req, res, next) => {
  console.error('Ошибка сервера:', err);
  res.status(500).json({
    error: 'Внутренняя ошибка сервера',
    message: err.message || 'Что-то пошло не так'
  });
});

module.exports = app;