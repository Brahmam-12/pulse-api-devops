const router= require('express').Router()
const db = require('../../db') // your pg pool

router.get('/', async (req, res) => {
    try {
        const query = 'SELECT * FROM monitors' // Example query to fetch all monitors
        const results = await db.query(query)
        res.json(results.rows)
    } catch (error) {
        res.status(500).json({ error: 'Error fetching monitors' })
    }
})

router.post('/', async (req, res) => {
    const { name, url, interval_seconds, is_active, user_id } = req.body
    const utc = new Date().toUTCString() // Get current UTC time
    const id = Math.floor(Math.random() * 1000) // Generate a random ID for demonstration purposes
    try {
        const query = `INSERT INTO monitors (id, user_id, name, url, interval_seconds, is_active, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)`
        const results = await db.query(query, [id, user_id, name, url, interval_seconds, is_active, utc]) // Example values
        res.status(201).json(results.rows[0])
    }
    catch (error) {
        res.status(500).json({ error: 'Error creating monitor' })
    }  
})

router.get('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const query = `SELECT * FROM monitors WHERE id = $1`
        const results = await db.query(query, [id])
        if (results.rows.length === 0) {
            return res.status(404).json({ error: 'Monitor not found' })
        }
        res.json(results.rows[0])
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching monitor' })
    }
})

router.delete('/:id', async (req, res) => {
    const { id } = req.params
    try {
        const query = `DELETE FROM monitors WHERE id = $1`  
        const results = await db.query(query, [id])
        if (results.rowCount === 0) {
            return res.status(404).json({ error: 'Monitor not found' })
        }       
        res.json({ message: 'Monitor deleted' })
    }
    catch (error) {
        res.status(500).json({ error: 'Error deleting monitor' })
    }
})

router.get('/:id/stats', async (req, res) => {
    const { id } = req.params
    try {
        const query = `SELECT uptime_percentage, average_latency FROM monitor_stats WHERE monitor_id = $1 AND timestamp >= NOW() - INTERVAL '24 HOURS'`
        const results = await db.query(query, [id])
        if (results.rows.length === 0) {
            return res.status(404).json({ error: 'No stats found for this monitor in the last 24 hours' })
        }
        res.json(results.rows)  
    }
    catch (error) {
        res.status(500).json({ error: 'Error fetching monitor stats' })
    }
})


module.exports = router  