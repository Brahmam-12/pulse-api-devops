const { Router } = require('express')
const router = Router()

router.use('/', require('./health/health.routes'))
router.use('/auth', require('./auth/auth.routes'))
router.use('/monitors', require('./monitor/monitor.routes'))
router.use('/admin', require('./admin/admin.routes'))

module.exports = router
