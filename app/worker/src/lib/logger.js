// Structured JSON logs with Winston on stdout (collected by the platform in containers).
const winston = require('winston')
const config = require('../config')

module.exports = winston.createLogger({
  level: config.LOG_LEVEL === 'silent' ? 'error' : config.LOG_LEVEL,
  silent: config.LOG_LEVEL === 'silent',
  defaultMeta: { service: 'pulse-worker' },
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [new winston.transports.Console()],
})
