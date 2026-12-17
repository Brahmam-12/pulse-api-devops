// The actual work: request a monitor's URL with a timeout and store the result.
// A failed check is a valid result ("down"), so it is saved, not thrown away.
// Only infrastructure errors (e.g. the database is down) throw, so BullMQ retries the job.
const config = require('../config')
const db = require('../lib/db')
const logger = require('../lib/logger')

async function performCheck(url, timeoutMs = config.CHECK_TIMEOUT_MS) {
  const started = performance.now()
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'user-agent': 'pulse-monitor/1.0' },
    })
    // We only need the status; cancel the body so the connection is released quickly.
    res.body?.cancel().catch(() => {})
    const latency = Math.round(performance.now() - started)
    return { status: res.ok ? 'up' : 'down', statusCode: res.status, latencyMs: latency, error: null }
  } catch (err) {
    const latency = Math.round(performance.now() - started)
    const reason = err.name === 'TimeoutError' ? `timeout after ${timeoutMs}ms` : err.cause?.code || err.message
    return { status: 'down', statusCode: null, latencyMs: latency, error: String(reason).slice(0, 500) }
  }
}

async function checkMonitor(job) {
  const { monitorId, url } = job.data
  const result = await performCheck(url)
  await db.query(
    `INSERT INTO checks (monitor_id, status, status_code, latency_ms, error) VALUES ($1, $2, $3, $4, $5)`,
    [monitorId, result.status, result.statusCode, result.latencyMs, result.error],
  )
  logger.info('check stored', { monitorId, ...result })
  return result
}

module.exports = { checkMonitor, performCheck }
