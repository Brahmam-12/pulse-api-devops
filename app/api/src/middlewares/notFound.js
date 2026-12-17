const { NotFound } = require('../lib/errors')
module.exports = (req, res, next) => next(NotFound(`Route ${req.method} ${req.path} not found`))
