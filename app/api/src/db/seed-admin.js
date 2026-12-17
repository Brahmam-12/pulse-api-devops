// Creates the first admin (signup always creates editors, so nobody can make themselves admin).
// Run with: npm run seed:admin   (reads ADMIN_EMAIL and ADMIN_PASSWORD from .env)
require('dotenv').config()
const bcrypt = require('bcryptjs')
const { pool } = require('./index')
const logger = require('../lib/logger')

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required')
  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12)
  await pool.query(
    `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET role = 'admin'`,
    [ADMIN_EMAIL.toLowerCase(), hash],
  )
  logger.info('admin user ready', { email: ADMIN_EMAIL })
}

seed()
  .catch((err) => { logger.error('seed failed', { err: err.message }); process.exitCode = 1 })
  .finally(() => pool.end())
