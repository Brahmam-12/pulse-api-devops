const { Router } = require('express')
const db = require('../../db')   // your pg pool
const router = Router()

// Liveness: is the process alive? Never check dependencies here.
router.get('/health', (req, res) => res.json({ status: 'ok' }))

// Readiness: can this pod serve traffic? Check the database.
router.get('/ready', async (req, res) => {
  try {
    await db.query('SELECT 1')
    res.json({ status: 'ready' })
  } catch (error) {
    res.status(503).json({ status: 'not ready' })
  }
})

router.get('/metrics', async (req, res) => {
  try {
    const query = 'SELECT COUNT(*) AS monitor_count FROM monitors'  
    const results = await db.query(query)
    const monitorCount = results.rows[0].monitor_count
    res.json({ monitor_count: monitorCount })
  } catch (error) {
    res.status(500).json({ error: 'Error fetching metrics' })
  }
})

module.exports = router