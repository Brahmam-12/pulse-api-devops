// Minimal migration runner: applies db/migrations/*.sql in name order, once each,
// and records them in schema_migrations. Run with: npm run migrate
const fs = require('fs')
const path = require('path')
const { pool } = require('./index')
const logger = require('../lib/logger')

async function migrate() {
  const client = await pool.connect()
  try {
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())`)
    const dir = path.join(__dirname, 'migrations')
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort()
    for (const file of files) {
      const { rowCount } = await client.query('SELECT 1 FROM schema_migrations WHERE name = $1', [file])
      if (rowCount) continue
      const sql = fs.readFileSync(path.join(dir, file), 'utf8')
      await client.query('BEGIN')
      try {
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file])
        await client.query('COMMIT')
        logger.info('migration applied', { file })
      } catch (err) {
        await client.query('ROLLBACK')
        throw err
      }
    }
    logger.info('migrations up to date')
  } finally {
    client.release()
    await pool.end()
  }
}

migrate().catch((err) => {
  logger.error('migration failed', { err: err.message })
  process.exit(1)
})
