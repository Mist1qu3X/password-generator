const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');

// Генерация пароля через query параметры (GET)
router.get('/generate', passwordController.generatePassword);

// Генерация пароля через body (POST)
router.post('/generate', passwordController.generatePasswordPost);

// Валидация пароля через path параметр
router.get('/validate/:password', passwordController.validatePassword);

// Получение истории сгенерированных паролей
router.get('/history', passwordController.getHistory);

// Очистка истории паролей
router.delete('/history', passwordController.clearHistory);

// Генерация нескольких паролей за один запрос
router.post('/bulk', passwordController.generateBulkPasswords);

module.exports = router;