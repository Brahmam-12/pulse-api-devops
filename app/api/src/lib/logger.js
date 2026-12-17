// Structured JSON logs with Winston (one JSON object per line on stdout).
// In containers, stdout is collected by the platform (Fluent Bit / Promtail), so the app never
// writes log files or ships logs itself.
// Never log request bodies or Authorization headers (passwords and tokens).
const winston = require('winston')
const config = require('../config')

module.exports = winston.createLogger({
  level: config.LOG_LEVEL === 'silent' ? 'error' : config.LOG_LEVEL,
  silent: config.LOG_LEVEL === 'silent',
  defaultMeta: { service: 'pulse-api' },
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [new winston.transports.Console()],
})
