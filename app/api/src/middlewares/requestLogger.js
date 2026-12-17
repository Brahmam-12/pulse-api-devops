// Logs one line per request when the response finishes: method, path, status, duration, request ID.
// Health checks and metrics scrapes are skipped (not user traffic; they would flood the logs).
const logger = require('../lib/logger')

const SKIP = new Set(['/health', '/ready', '/metrics'])

module.exports = function requestLogger(req, res, next) {
  if (SKIP.has(req.path)) return next()
  const start = process.hrtime.bigint()
  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'
    logger.log(level, 'request completed', {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Math.round(durationMs),
      userId: req.user?.id,
    })
  })
  next()
}
