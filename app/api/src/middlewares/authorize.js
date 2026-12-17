// Authorization: WHAT may you do? A factory that returns middleware:
//   router.post('/', authenticate, authorize('admin', 'editor'), handler)
// Role not in the allowed list -> 403. Must run after authenticate.
const { Unauthorized, Forbidden } = require('../lib/errors')

module.exports = function authorize(...allowedRoles) {
  return function (req, res, next) {
    if (!req.user) return next(Unauthorized())
    if (!allowedRoles.includes(req.user.role)) return next(Forbidden('Insufficient role'))
    return next()
  }
}
