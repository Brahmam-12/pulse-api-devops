const { Router } = require('express')
const db = require('../../db')
const redis = require('../../lib/redis')
const { register } = require('../../lib/metrics')

const router = Router()

// Liveness: is the process alive? Never check dependencies here, or a DB blip restarts every pod.
router.get('/health', (req, res) => res.json({ status: 'ok' }))

// Readiness: can this instance serve traffic right now? Checks Postgres and Redis.
router.get('/ready', async (req, res) => {
  const checks = { postgres: 'ok', redis: 'ok' }
  try { await db.query('SELECT 1') } catch { checks.postgres = 'down' }
  try { await redis.ping() } catch { checks.redis = 'down' }
  const ready = Object.values(checks).every((s) => s === 'ok')
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not ready', checks })
})

// Prometheus scrape endpoint (text format, not JSON).
router.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType)
  res.end(await register.metrics())
})

module.exports = router
