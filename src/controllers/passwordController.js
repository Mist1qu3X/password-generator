const passwordGenerator = require('../utils/passwordGenerator');

// Хранилище истории паролей (в реальном приложении использовалась бы БД)
let passwordHistory = [];

/**
 * Генерация пароля через GET запрос с query параметрами
 */
const generatePassword = (req, res) => {
  try {
    const {
      length = 12,
      uppercase = 'true',
      numbers = 'true',
      symbols = 'true',
      excludeSimilar = 'false'
    } = req.query;

    const password = passwordGenerator.generate({
      length: parseInt(length),
      uppercase: uppercase === 'true',
      numbers: numbers === 'true',
      symbols: symbols === 'true',
      excludeSimilar: excludeSimilar === 'true'
    });

    // Сохраняем в историю
    const historyEntry = {
      password,
      length: parseInt(length),
      timestamp: new Date().toISOString(),
      parameters: {
        uppercase: uppercase === 'true',
        numbers: numbers === 'true',
        symbols: symbols === 'true'
      }
    };
    
    passwordHistory.unshift(historyEntry);
    
    // Ограничиваем историю 10 последними записями
    if (passwordHistory.length > 10) {
      passwordHistory = passwordHistory.slice(0, 10);
    }

    res.json({
      success: true,
      password,
      details: {
        length: parseInt(length),
        hasUppercase: uppercase === 'true',
        hasNumbers: numbers === 'true',
        hasSymbols: symbols === 'true',
        strength: passwordGenerator.checkStrength(password).score
      },
      timestamp: historyEntry.timestamp
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при генерации пароля',
      message: error.message
    });
  }
};

/**
 * Генерация пароля через POST запрос с JSON body
 */
const generatePasswordPost = (req, res) => {
  try {
    const {
      length = 12,
      uppercase = true,
      numbers = true,
      symbols = true,
      excludeSimilar = false
    } = req.body;

    if (length < 4 || length > 50) {
      return res.status(400).json({
        success: false,
        error: 'Некорректная длина пароля',
        message: 'Длина пароля должна быть от 4 до 50 символов'
      });
    }

    const password = passwordGenerator.generate({
      length: parseInt(length),
      uppercase,
      numbers,
      symbols,
      excludeSimilar
    });

    // Сохраняем в историю
    const historyEntry = {
      password,
      length: parseInt(length),
      timestamp: new Date().toISOString(),
      parameters: { uppercase, numbers, symbols }
    };
    
    passwordHistory.unshift(historyEntry);
    
    // Ограничиваем историю 10 последними записями
    if (passwordHistory.length > 10) {
      passwordHistory = passwordHistory.slice(0, 10);
    }

    const strength = passwordGenerator.checkStrength(password);

    res.json({
      success: true,
      password,
      details: {
        length: parseInt(length),
        hasUppercase: uppercase,
        hasNumbers: numbers,
        hasSymbols: symbols,
        strength: strength.score,
        feedback: strength.feedback
      },
      timestamp: historyEntry.timestamp
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при генерации пароля',
      message: error.message
    });
  }
};

/**
 * Валидация пароля через path параметр
 */
const validatePassword = (req, res) => {
  try {
    const { password } = req.params;
    
    if (!password || password.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Пароль не предоставлен'
      });
    }

    const validation = passwordGenerator.checkStrength(password);

    res.json({
      success: true,
      password,
      isValid: validation.score >= 3,
      ...validation,
      suggestions: validation.feedback.suggestions
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при валидации пароля',
      message: error.message
    });
  }
};

/**
 * Получение истории сгенерированных паролей
 */
const getHistory = (req, res) => {
  res.json({
    success: true,
    count: passwordHistory.length,
    history: passwordHistory
  });
};

/**
 * Очистка истории паролей
 */
const clearHistory = (req, res) => {
  const count = passwordHistory.length;
  passwordHistory = [];
  
  res.json({
    success: true,
    message: `История очищена. Удалено ${count} паролей.`,
    count
  });
};

/**
 * Генерация нескольких паролей за один запрос
 */
const generateBulkPasswords = (req, res) => {
  try {
    const {
      count = 5,
      length = 12,
      uppercase = true,
      numbers = true,
      symbols = true
    } = req.body;

    if (count < 1 || count > 20) {
      return res.status(400).json({
        success: false,
        error: 'Некорректное количество паролей',
        message: 'Количество паролей должно быть от 1 до 20'
      });
    }

    const passwords = [];
    for (let i = 0; i < count; i++) {
      const password = passwordGenerator.generate({
        length: parseInt(length),
        uppercase,
        numbers,
        symbols
      });

      passwords.push({
        password,
        strength: passwordGenerator.checkStrength(password).score
      });

      // Сохраняем в историю
      const historyEntry = {
        password,
        length: parseInt(length),
        timestamp: new Date().toISOString(),
        parameters: { uppercase, numbers, symbols }
      };
      
      passwordHistory.unshift(historyEntry);
    }
    
    // Ограничиваем историю 10 последними записями
    if (passwordHistory.length > 10) {
      passwordHistory = passwordHistory.slice(0, 10);
    }

    res.json({
      success: true,
      count,
      passwords,
      parameters: {
        length,
        uppercase,
        numbers,
        symbols
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: 'Ошибка при генерации паролей',
      message: error.message
    });
  }
};

module.exports = {
  generatePassword,
  generatePasswordPost,
  validatePassword,
  getHistory,
  clearHistory,
  generateBulkPasswords
};