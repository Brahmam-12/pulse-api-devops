// Typed errors. Throw these from services; the error handler turns them into HTTP responses.
class AppError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}
const BadRequest = (msg = 'Bad request', details) => new AppError(400, msg, details)
const Unauthorized = (msg = 'Unauthorized') => new AppError(401, msg)
const Forbidden = (msg = 'Forbidden') => new AppError(403, msg)
const NotFound = (msg = 'Not found') => new AppError(404, msg)
const Conflict = (msg = 'Conflict') => new AppError(409, msg)

module.exports = { AppError, BadRequest, Unauthorized, Forbidden, NotFound, Conflict }
