/**
 * Утилиты для генерации и валидации паролей
 */

const uppercaseChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const lowercaseChars = 'abcdefghijkmnpqrstuvwxyz';
const numberChars = '23456789';
const symbolChars = '!@#$%^&*()-_=+[]{}|;:,.<>?';
const similarChars = 'il1Lo0O';

/**
 * Генерация случайного пароля
 * @param {Object} options - Настройки генерации
 * @param {number} options.length - Длина пароля
 * @param {boolean} options.uppercase - Включить заглавные буквы
 * @param {boolean} options.numbers - Включить цифры
 * @param {boolean} options.symbols - Включить символы
 * @param {boolean} options.excludeSimilar - Исключить похожие символы
 * @returns {string} Сгенерированный пароль
 */
const generate = (options = {}) => {
  const {
    length = 12,
    uppercase = true,
    numbers = true,
    symbols = true,
    excludeSimilar = false
  } = options;

  let charset = '';
  let password = '';
  
  // Строчные буквы всегда включены
  charset += lowercaseChars;
  
  // Добавляем дополнительные наборы символов
  if (uppercase) charset += uppercaseChars;
  if (numbers) charset += numberChars;
  if (symbols) charset += symbolChars;
  
  // Исключаем похожие символы если нужно
  if (excludeSimilar) {
    charset = charset.split('').filter(char => !similarChars.includes(char)).join('');
  }
  
  if (charset.length === 0) {
    throw new Error('Не выбрано ни одного типа символов для генерации пароля');
  }
  
  // Генерация пароля
  const charsetLength = charset.length;
  const randomValues = new Uint32Array(length);
  crypto.getRandomValues(randomValues);
  
  for (let i = 0; i < length; i++) {
    password += charset[randomValues[i] % charsetLength];
  }
  
  return password;
};

/**
 * Проверка сложности пароля
 * @param {string} password - Пароль для проверки
 * @returns {Object} Результат проверки
 */
const checkStrength = (password) => {
  let score = 0;
  const feedback = {
    suggestions: []
  };
  
  // Проверка длины
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;
  
  // Проверка наличия заглавных букв
  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.suggestions.push('Добавьте заглавные буквы');
  }
  
  // Проверка наличия строчных букв
  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.suggestions.push('Добавьте строчные буквы');
  }
  
  // Проверка наличия цифр
  if (/[0-9]/.test(password)) {
    score += 1;
  } else {
    feedback.suggestions.push('Добавьте цифры');
  }
  
  // Проверка наличия специальных символов
  if (/[!@#$%^&*()\-_=+[\]{}|;:,.<>?]/.test(password)) {
    score += 1;
  } else {
    feedback.suggestions.push('Добавьте специальные символы');
  }
  
  // Проверка на распространенные слабые пароли
  const weakPasswords = [
    'password', '123456', 'qwerty', 'admin', 'welcome',
    'monkey', 'letmein', 'password1', '12345678', '123456789'
  ];
  
  if (weakPasswords.includes(password.toLowerCase())) {
    score = 0;
    feedback.suggestions.push('Этот пароль слишком распространен, выберите другой');
  }
  
  // Проверка на последовательности
  if (/(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz|012|123|234|345|456|567|678|789)/i.test(password)) {
    score = Math.max(0, score - 1);
    feedback.suggestions.push('Избегайте последовательностей символов');
  }
  
  // Определение уровня сложности
  let strengthLevel;
  if (score >= 8) strengthLevel = 'Очень сильный';
  else if (score >= 6) strengthLevel = 'Сильный';
  else if (score >= 4) strengthLevel = 'Средний';
  else if (score >= 2) strengthLevel = 'Слабый';
  else strengthLevel = 'Очень слабый';
  
  return {
    score,
    strengthLevel,
    length: password.length,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumbers: /[0-9]/.test(password),
    hasSymbols: /[!@#$%^&*()\-_=+[\]{}|;:,.<>?]/.test(password),
    feedback
  };
};

/**
 * Генерация мнемонического пароля
 * @param {number} wordCount - Количество слов
 * @returns {string} Мнемонический пароль
 */
const generateMemorable = (wordCount = 4) => {
  const words = [
    'apple', 'brave', 'cloud', 'dragon', 'eagle', 'flower', 'garden', 'happy',
    'island', 'jungle', 'kingdom', 'legend', 'mountain', 'night', 'ocean',
    'planet', 'quiet', 'river', 'sunset', 'travel', 'unique', 'victory',
    'wonder', 'yellow', 'zenith'
  ];
  
  const selectedWords = [];
  for (let i = 0; i < wordCount; i++) {
    const randomIndex = Math.floor(Math.random() * words.length);
    selectedWords.push(words[randomIndex]);
  }
  
  // Добавляем число и символ для усиления
  const randomNumber = Math.floor(Math.random() * 100);
  const randomSymbol = symbolChars[Math.floor(Math.random() * symbolChars.length)];
  
  return selectedWords.join('-') + randomNumber + randomSymbol;
};

module.exports = {
  generate,
  checkStrength,
  generateMemorable
};