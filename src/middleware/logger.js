/**
 * Пользовательский middleware для логирования запросов
 */
const logger = (req, res, next) => {
  const startTime = Date.now();
  
  // Логируем информацию о входящем запросе
  console.log(`📥 [${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  
  if (req.body && Object.keys(req.body).length > 0) {
    console.log('📦 Тело запроса:', req.body);
  }
  
  if (req.query && Object.keys(req.query).length > 0) {
    console.log('🔍 Query параметры:', req.query);
  }
  
  if (req.params && Object.keys(req.params).length > 0) {
    console.log('🎯 Path параметры:', req.params);
  }
  
  // Перехватываем завершение запроса для логирования времени выполнения
  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log(`📤 [${new Date().toISOString()}] ${req.method} ${req.originalUrl} - ${res.statusCode} (${duration}ms)`);
    console.log('─'.repeat(50));
  });
  
  next();
};

module.exports = logger;