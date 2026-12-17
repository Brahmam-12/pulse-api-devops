// Unit tests for authentication (who are you?) and authorization (what may you do?).
const jwt = require('jsonwebtoken')
const authenticate = require('../../src/middlewares/authenticate')
const authorize = require('../../src/middlewares/authorize')

const SECRET = process.env.JWT_SECRET
const run = (mw, req) => new Promise((resolve) => mw(req, {}, (err) => resolve(err)))
const reqWith = (token) => ({ get: (h) => (h === 'authorization' && token ? `Bearer ${token}` : undefined) })

describe('authenticate', () => {
  test('valid token sets req.user', async () => {
    const token = jwt.sign({ role: 'editor' }, SECRET, { subject: '7', expiresIn: '5m' })
    const req = reqWith(token)
    expect(await run(authenticate, req)).toBeUndefined()
    expect(req.user).toEqual({ id: 7, role: 'editor' })
  })

  test('missing token -> 401', async () => {
    expect((await run(authenticate, reqWith(null))).status).toBe(401)
  })

  test('tampered token (signed with another secret) -> 401', async () => {
    const token = jwt.sign({ role: 'admin' }, 'some-other-secret-value-xxxxxxxxxxxxxx', { subject: '1' })
    expect((await run(authenticate, reqWith(token))).status).toBe(401)
  })

  test('expired token -> 401', async () => {
    const token = jwt.sign({ role: 'editor', exp: Math.floor(Date.now() / 1000) - 10 }, SECRET, { subject: '1' })
    expect((await run(authenticate, reqWith(token))).status).toBe(401)
  })
})

describe('authorize', () => {
  test('allowed role passes', async () => {
    expect(await run(authorize('admin', 'editor'), { user: { id: 1, role: 'editor' } })).toBeUndefined()
  })

  test('viewer cannot write -> 403', async () => {
    expect((await run(authorize('admin', 'editor'), { user: { id: 1, role: 'viewer' } })).status).toBe(403)
  })

  test('no user -> 401', async () => {
    expect((await run(authorize('admin'), {})).status).toBe(401)
  })
})
