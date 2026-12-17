const app = require('./app')
const PORT = process.env.PORT || 3000

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})

function shutdown(signal) {
  console.log(`${signal} received: closing HTTP server`)
  server.close((err) => {
    if (err) { console.error(err); process.exit(1) }
    // close DB pool here, e.g. await db.end()
    console.log('HTTP server closed')
    process.exit(0)
  })
  // force exit if connections don't drain in time
  setTimeout(() => process.exit(1), 10_000).unref()
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))