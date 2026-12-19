import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDatabase } from './config/database.js'
import { createApp } from './app.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const port = Number(process.env.PORT) || 5000

async function start() {
  await connectDatabase()

  const server = createServer(createApp())
  server.on('error', async (error) => {
    console.error(
      error.code === 'EADDRINUSE'
        ? `Port ${port} is already in use; the existing process was not stopped.`
        : 'HTTP server failed to start.',
    )
    process.exitCode = 1
    await mongoose.disconnect()
  })
  server.listen(port, () => {
    console.info(`BillAudit API listening on port ${port}.`)
  })

  let shuttingDown = false
  const shutdown = (signal) => {
    if (shuttingDown) return
    shuttingDown = true
    console.info(`${signal} received; closing the HTTP server and MongoDB connection.`)

    server.close(async (error) => {
      if (error) {
        console.error('HTTP server shutdown failed.')
        process.exitCode = 1
      }

      try {
        await mongoose.disconnect()
        console.info('MongoDB connection closed.')
      } catch {
        console.error('MongoDB shutdown failed.')
        process.exitCode = 1
      }
    })
  }

  process.once('SIGINT', () => shutdown('SIGINT'))
  process.once('SIGTERM', () => shutdown('SIGTERM'))
}

start().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
