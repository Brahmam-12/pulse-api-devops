// Starts the HTTP server and handles graceful shutdown.
// On SIGTERM (Docker/Kubernetes stop): stop accepting new connections, let in-flight requests finish,
// close Postgres and Redis, then exit. A timer forces exit if draining takes too long.
const config = require('./config')
const app = require('./app')
const logger = require('./lib/logger')
const { pool } = require('./db')
const redis = require('./lib/redis')

const server = app.listen(config.PORT, () => logger.info('pulse-api listening', { port: config.PORT }))

// Keep-alive must outlive the load balancer's idle timeout to avoid 502s on reused connections.
server.keepAliveTimeout = 65_000
server.headersTimeout = 66_000

let shuttingDown = false
async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  logger.info('shutdown started', { signal })
  setTimeout(() => { logger.error('forced exit after timeout'); process.exit(1) }, 10_000).unref()

  server.close(async (err) => {
    if (err) logger.error('error closing http server', { err: err.message })
    await Promise.allSettled([pool.end(), redis.quit()])
    logger.info('shutdown complete')
    process.exit(err ? 1 : 0)
  })
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('unhandledRejection', (reason) => logger.error('unhandled promise rejection', { reason: String(reason) }))
