import cors from 'cors'
import express from 'express'
import healthRouter from './routes/healthRoutes.js'

export function createApp() {
  const app = express()
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

  app.use(cors({ origin: clientOrigin }))
  app.use(express.json())
  app.use('/api/v1', healthRouter)

  return app
}
