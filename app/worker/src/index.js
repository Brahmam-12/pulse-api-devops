// Starts the BullMQ worker and the per-minute scheduler, with graceful shutdown on SIGTERM:
// stop scheduling, let running checks finish, then close Redis and Postgres.
const config = require('./config')
const { Worker } = require('bullmq')
const logger = require('./lib/logger')
const db = require('./lib/db')
const { connection, checksQueue, QUEUE_NAME } = require('./lib/queue')
const { checkMonitor } = require('./jobs/checkMonitor')
const { enqueueDueChecks } = require('./scheduler')

const worker = new Worker(QUEUE_NAME, checkMonitor, { connection, concurrency: config.WORKER_CONCURRENCY })
worker.on('failed', (job, err) => logger.warn('job failed', { jobId: job?.id, err: err.message }))
worker.on('error', (err) => logger.error('worker error', { err: err.message }))

// Align the scheduler to the start of each minute.
let timer
function scheduleNextTick() {
  const delay = 60_000 - (Date.now() % 60_000)
  timer = setTimeout(async () => {
    try { await enqueueDueChecks() } catch (err) { logger.error('scheduler tick failed', { err: err.message }) }
    scheduleNextTick()
  }, delay)
}
scheduleNextTick()
logger.info('pulse-worker started', { concurrency: config.WORKER_CONCURRENCY })

let shuttingDown = false
async function shutdown(signal) {
  if (shuttingDown) return
  shuttingDown = true
  logger.info('shutdown started', { signal })
  setTimeout(() => { logger.error('forced exit after timeout'); process.exit(1) }, 25_000).unref()
  clearTimeout(timer)
  await worker.close() // waits for in-progress jobs to finish
  await Promise.allSettled([checksQueue.close(), db.pool.end()])
  await connection.quit().catch(() => {})
  logger.info('shutdown complete')
  process.exit(0)
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))
process.on('unhandledRejection', (reason) => logger.error('unhandled promise rejection', { reason: String(reason) }))
