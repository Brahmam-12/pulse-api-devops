// Every minute, enqueue one check job per active monitor.
// The jobId includes the minute, so if two scheduler ticks overlap (or two workers run),
// BullMQ ignores the duplicate: each monitor is checked at most once per minute (idempotency).
const db = require('./lib/db')
const logger = require('./lib/logger')
const { checksQueue } = require('./lib/queue')

async function enqueueDueChecks(now = Date.now()) {
  const minuteBucket = Math.floor(now / 60_000)
  const { rows } = await db.query(
    `SELECT id, url, interval_seconds FROM monitors WHERE is_active = true`,
  )
  // Respect each monitor's interval: a 300s monitor is only due every 5th minute.
  const due = rows.filter((m) => minuteBucket % Math.max(1, Math.round(m.interval_seconds / 60)) === 0)
  if (due.length) {
    await checksQueue.addBulk(
      due.map((m) => ({
        name: 'check',
        data: { monitorId: Number(m.id), url: m.url },
        opts: {
          jobId: `check-${m.id}-${minuteBucket}`,
          attempts: 3,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: 1000,
          removeOnFail: 1000,
        },
      })),
    )
  }
  logger.info('scheduler tick', { active: rows.length, enqueued: due.length })
  return due.length
}

module.exports = { enqueueDueChecks }
