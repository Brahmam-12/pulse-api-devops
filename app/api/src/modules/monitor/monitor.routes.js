// Every monitor route needs a valid token. Viewers are read-only; editors and admins can write.
const router = require('express').Router()
const authenticate = require('../../middlewares/authenticate')
const authorize = require('../../middlewares/authorize')
const validate = require('../../middlewares/validate')
const asyncHandler = require('../../lib/asyncHandler')
const { idParam, createMonitorSchema, listQuery } = require('./monitor.schema')
const c = require('./monitor.controller')

const ALL = ['admin', 'editor', 'viewer']
const WRITERS = ['admin', 'editor']

router.use(authenticate)

router.get('/', authorize(...ALL), validate({ query: listQuery }), asyncHandler(c.list))
router.post('/', authorize(...WRITERS), validate({ body: createMonitorSchema }), asyncHandler(c.create))
router.get('/:id', authorize(...ALL), validate({ params: idParam }), asyncHandler(c.get))
router.delete('/:id', authorize(...WRITERS), validate({ params: idParam }), asyncHandler(c.remove))
router.get('/:id/stats', authorize(...ALL), validate({ params: idParam }), asyncHandler(c.stats))

module.exports = router
