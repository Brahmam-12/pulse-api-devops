const express = require('express')
const routes = require('./modules/routes')

const app = express()
app.use(express.json())

app.get('/healthz', (req, res) => res.json({ status: 'ok' }))  // for Kubernetes health checks
app.use(routes)

module.exports = app