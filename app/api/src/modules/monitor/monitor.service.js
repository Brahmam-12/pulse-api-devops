// Monitor business logic, including ownership rules:
//   admin  -> can see and delete every monitor
//   others -> only their own; someone else's monitor returns 404 (don't reveal that it exists)
const db = require('../../db')
const { NotFound } = require('../../lib/errors')

const isAdmin = (user) => user.role === 'admin'

async function list(user, { page, limit }) {
  const offset = (page - 1) * limit
  const params = isAdmin(user) ? [limit, offset] : [limit, offset, user.id]
  const where = isAdmin(user) ? '' : 'WHERE user_id = $3'
  const { rows } = await db.query(
    `SELECT id, user_id, name, url, interval_seconds, is_active, created_at
       FROM monitors ${where} ORDER BY id DESC LIMIT $1 OFFSET $2`,
    params,
  )
  const countSql = `SELECT COUNT(*)::int AS total FROM monitors ${isAdmin(user) ? '' : 'WHERE user_id = $1'}`
  const { rows: countRows } = await db.query(countSql, isAdmin(user) ? [] : [user.id])
  return { data: rows, page, limit, total: countRows[0].total }
}

async function create(user, input) {
  const { rows } = await db.query(
    `INSERT INTO monitors (user_id, name, url, interval_seconds, is_active)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, name, url, interval_seconds, is_active, created_at`,
    [user.id, input.name, input.url, input.interval_seconds, input.is_active],
  )
  return rows[0]
}

async function getOwned(user, id) {
  const { rows } = await db.query(
    'SELECT id, user_id, name, url, interval_seconds, is_active, created_at FROM monitors WHERE id = $1',
    [id],
  )
  const monitor = rows[0]
  if (!monitor || (!isAdmin(user) && Number(monitor.user_id) !== user.id)) throw NotFound('Monitor not found')
  return monitor
}

async function getWithRecentChecks(user, id) {
  const monitor = await getOwned(user, id)
  const { rows: checks } = await db.query(
    `SELECT status, status_code, latency_ms, error, checked_at
       FROM checks WHERE monitor_id = $1 ORDER BY checked_at DESC LIMIT 20`,
    [id],
  )
  return { ...monitor, recent_checks: checks }
}

async function remove(user, id) {
  await getOwned(user, id)
  await db.query('DELETE FROM monitors WHERE id = $1', [id])
}

async function stats(user, id) {
  await getOwned(user, id)
  const { rows } = await db.query(
    `SELECT COUNT(*)::int                                              AS total_checks,
            ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'up') / NULLIF(COUNT(*), 0), 2) AS uptime_percent,
            ROUND(AVG(latency_ms) FILTER (WHERE status = 'up'))::int  AS avg_latency_ms
       FROM checks
      WHERE monitor_id = $1 AND checked_at >= now() - interval '24 hours'`,
    [id],
  )
  return { monitor_id: id, window: '24h', ...rows[0] }
}

module.exports = { list, create, getWithRecentChecks, remove, stats }
