// Validates req.body / req.query / req.params against a Zod schema and replaces them with the parsed
// (typed, defaulted) values. Invalid input -> 400 with field-level details.
const { BadRequest } = require('../lib/errors')

module.exports = function validate(schemas) {
  return function (req, res, next) {
    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue
      const result = schemas[part].safeParse(req[part])
      if (!result.success) return next(BadRequest('Validation failed', result.error.flatten().fieldErrors))
      req[part] = result.data
    }
    return next()
  }
}
