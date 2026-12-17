// Express 4 does not catch errors thrown in async handlers. This wrapper forwards them to next(),
// so they reach the central error handler instead of crashing or hanging the request.
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
