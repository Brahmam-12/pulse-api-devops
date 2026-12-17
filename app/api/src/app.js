// Builds the Express app. No app.listen() here, so tests can import it without opening a port.
const express = require('express')
const helmet = require('helmet')
const requestId = require('./middlewares/requestId')
const requestLogger = require('./middlewares/requestLogger')
const notFound = require('./middlewares/notFound')
const errorHandler = require('./middlewares/errorHandler')
const { metricsMiddleware } = require('./lib/metrics')
const routes = require('./modules')

const app = express()

app.disable('x-powered-by')
app.use(helmet())
app.use(requestId)
app.use(requestLogger)
app.use(metricsMiddleware)
app.use(express.json({ limit: '100kb' }))

app.use(routes)

app.use(notFound)
app.use(errorHandler)

module.exports = app
