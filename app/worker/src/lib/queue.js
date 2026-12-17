// BullMQ needs its own Redis connection with maxRetriesPerRequest: null (blocking commands).
const IORedis = require('ioredis')
const { Queue } = require('bullmq')
const config = require('../config')

const connection = new IORedis(config.REDIS_URL, { maxRetriesPerRequest: null })
const QUEUE_NAME = 'monitor-checks'
const checksQueue = new Queue(QUEUE_NAME, { connection })

module.exports = { connection, checksQueue, QUEUE_NAME }
