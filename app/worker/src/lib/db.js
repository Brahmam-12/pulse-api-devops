const { Pool } = require('pg')
const config = require('../config')
const logger = require('./logger')

const pool = new Pool({ connectionString: config.DATABASE_URL, max: 10 })
pool.on('error', (err) => logger.error('unexpected postgres pool error', { err: err.message }))

module.exports = { query: (text, params) => pool.query(text, params), pool }
