// Redis client used by the API for readiness checks (the worker owns the job queue).
const Redis = require('ioredis')
const config = require('../config')
const logger = require('./logger')

const redis = new Redis(config.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 })
redis.on('error', (err) => logger.warn('redis error', { err: err.message }))

module.exports = redis
