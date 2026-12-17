const { Router } = require('express')
const router = Router()

router.use('/', require('./health/health.routes'))
router.use('/auth', require('./auth/auth.routes'))
router.use('/monitor', require('./monitors/monitor.routes'))

module.exports = router