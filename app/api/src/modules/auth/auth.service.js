// Business logic for auth. No req/res here, so it is easy to unit test.
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../../db')
const config = require('../../config')
const { Conflict, Unauthorized } = require('../../lib/errors')

const BCRYPT_ROUNDS = 12

async function signup({ email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  try {
    // Role is never taken from the request: every signup is an 'editor'.
    const { rows } = await db.query(
      `INSERT INTO users (email, password_hash) VALUES ($1, $2)
       RETURNING id, email, role, created_at`,
      [email, passwordHash],
    )
    return rows[0]
  } catch (err) {
    if (err.code === '23505') throw Conflict('Email already registered') // unique_violation
    throw err
  }
}

function signToken(user) {
  return jwt.sign({ role: user.role }, config.JWT_SECRET, {
    subject: String(user.id),
    expiresIn: config.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  })
}

async function login({ email, password }) {
  const { rows } = await db.query('SELECT id, email, role, password_hash FROM users WHERE email = $1', [email])
  const user = rows[0]
  // Same message whether the email or the password is wrong, so attackers can't discover valid emails.
  const ok = user && (await bcrypt.compare(password, user.password_hash))
  if (!ok) throw Unauthorized('Invalid email or password')
  return { token: signToken(user), user: { id: user.id, email: user.email, role: user.role } }
}

module.exports = { signup, login, signToken }
