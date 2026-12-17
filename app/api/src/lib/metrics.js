// Prometheus metrics: default Node.js metrics + request count and latency per route.
const client = require('prom-client')

const register = new client.Registry()
client.collectDefaultMetrics({ register, prefix: 'pulse_api_' })

const httpRequestDuration = new client.Histogram({
  name: 'pulse_api_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2, 5],
  registers: [register],
})

// Use the route pattern (/monitors/:id), not the raw URL, to keep label cardinality low.
function metricsMiddleware(req, res, next) {
  const end = httpRequestDuration.startTimer()
  res.on('finish', () => {
    const route = req.route ? `${req.baseUrl}${req.route.path}` : 'unmatched'
    end({ method: req.method, route, status: res.statusCode })
  })
  next()
}

module.exports = { register, metricsMiddleware }
