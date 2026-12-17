// The URL check logic, with fetch and the database mocked.
jest.mock('../../src/lib/db', () => ({ query: jest.fn().mockResolvedValue({ rows: [] }), pool: {} }))

const db = require('../../src/lib/db')
const { performCheck, checkMonitor } = require('../../src/jobs/checkMonitor')

afterEach(() => jest.restoreAllMocks())

test('2xx response is "up"', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, status: 200, body: null })
  const r = await performCheck('https://example.com')
  expect(r).toMatchObject({ status: 'up', statusCode: 200, error: null })
})

test('5xx response is "down" with the status code', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 503, body: null })
  const r = await performCheck('https://example.com')
  expect(r).toMatchObject({ status: 'down', statusCode: 503 })
})

test('timeout is "down" with a clear error', async () => {
  const err = new Error('aborted'); err.name = 'TimeoutError'
  jest.spyOn(global, 'fetch').mockRejectedValue(err)
  const r = await performCheck('https://example.com', 1000)
  expect(r).toMatchObject({ status: 'down', statusCode: null, error: 'timeout after 1000ms' })
})

test('checkMonitor stores the result in the checks table', async () => {
  jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, status: 200, body: null })
  await checkMonitor({ data: { monitorId: 5, url: 'https://example.com' } })
  expect(db.query).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO checks'), [5, 'up', 200, expect.any(Number), null])
})
