// One place that turns errors into HTTP responses. Known AppErrors keep their status;
// anything unexpected becomes a 500 without leaking stack traces to the client.
const { AppError } = require('../lib/errors')
const logger = require('../lib/logger')

// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message, details: err.details, requestId: req.id })
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body', requestId: req.id })
  }
  logger.error('unhandled error', { requestId: req.id, error: err.message, stack: err.stack })
  return res.status(500).json({ error: 'Internal server error', requestId: req.id })
}
