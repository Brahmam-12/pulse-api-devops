// One shared connection pool for the whole process. Always use parameterised queries ($1, $2...)
// so user input can never change the SQL (prevents SQL injection).
const { Pool } = require('pg')
const config = require('../config')
const logger = require('../lib/logger')

const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 10,                      // max open connections
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

pool.on('error', (err) => logger.error('unexpected postgres pool error', { err: err.message }))

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
}
