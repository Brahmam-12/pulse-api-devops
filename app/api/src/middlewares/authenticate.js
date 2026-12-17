// Authentication: WHO are you? Verifies the JWT and puts { id, role } on req.user.
// Missing, invalid or expired token -> 401.
const jwt = require('jsonwebtoken')
const config = require('../config')
const { Unauthorized } = require('../lib/errors')

module.exports = function authenticate(req, res, next) {
  const header = req.get('authorization') || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) return next(Unauthorized('Missing bearer token'))
  try {
    const payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] })
    req.user = { id: Number(payload.sub), role: payload.role }
    return next()
  } catch {
    return next(Unauthorized('Invalid or expired token'))
  }
}
