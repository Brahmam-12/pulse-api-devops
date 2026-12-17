// Gives every request an ID (or reuses one from a load balancer) so you can follow it through the logs.
const { randomUUID } = require('crypto')

module.exports = function requestId(req, res, next) {
  req.id = req.get('x-request-id') || randomUUID()
  res.set('x-request-id', req.id)
  next()
}
