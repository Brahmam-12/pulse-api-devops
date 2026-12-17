const router = require('express').Router()
const validate = require('../../middlewares/validate')
const asyncHandler = require('../../lib/asyncHandler')
const { signupSchema, loginSchema } = require('./auth.schema')
const controller = require('./auth.controller')

router.post('/signup', validate({ body: signupSchema }), asyncHandler(controller.signup))
router.post('/login', validate({ body: loginSchema }), asyncHandler(controller.login))

module.exports = router
