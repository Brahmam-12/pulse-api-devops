// HTTP-level tests with Supertest. Postgres and Redis are mocked, so no services are needed.
jest.mock('../../src/db', () => ({ query: jest.fn(), pool: { end: jest.fn() } }))
jest.mock('../../src/lib/redis', () => ({ ping: jest.fn(), quit: jest.fn() }))

const request = require('supertest')
const app = require('../../src/app')
const db = require('../../src/db')
const redis = require('../../src/lib/redis')

describe('health endpoints', () => {
  test('GET /health -> 200', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })

  test('GET /ready -> 200 when postgres and redis are up', async () => {
    db.query.mockResolvedValueOnce({ rows: [] })
    redis.ping.mockResolvedValueOnce('PONG')
    const res = await request(app).get('/ready')
    expect(res.status).toBe(200)
  })

  test('GET /ready -> 503 when postgres is down', async () => {
    db.query.mockRejectedValueOnce(new Error('connection refused'))
    redis.ping.mockResolvedValueOnce('PONG')
    const res = await request(app).get('/ready')
    expect(res.status).toBe(503)
    expect(res.body.checks.postgres).toBe('down')
  })

  test('GET /metrics returns Prometheus text', async () => {
    const res = await request(app).get('/metrics')
    expect(res.status).toBe(200)
    expect(res.text).toContain('pulse_api_http_request_duration_seconds')
  })
})

describe('validation and auth on monitors', () => {
  test('POST /auth/signup with a bad email -> 400', async () => {
    const res = await request(app).post('/auth/signup').send({ email: 'nope', password: 'longenough' })
    expect(res.status).toBe(400)
    expect(res.body.details.email).toBeDefined()
  })

  test('GET /monitors without a token -> 401', async () => {
    const res = await request(app).get('/monitors')
    expect(res.status).toBe(401)
  })

  test('unknown route -> 404', async () => {
    const res = await request(app).get('/does-not-exist')
    expect(res.status).toBe(404)
  })
})
