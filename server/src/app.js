import cors from 'cors'
import express from 'express'
import auditRouter from './routes/auditRoutes.js'
import invoiceRouter from './routes/invoiceRoutes.js'
import healthRouter from './routes/healthRoutes.js'
import vendorRouter from './routes/vendorRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'

export function createApp() {
  const app = express()
  const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

  app.use(cors({ origin: clientOrigin }))
  app.use(express.json())
  app.use('/api/v1', healthRouter)
  app.use('/api/v1/audits', auditRouter)
  app.use('/api/v1/vendors', vendorRouter)
  app.use('/api/v1/invoices', invoiceRouter)
  app.use(notFoundHandler)
  app.use(errorHandler)

  return app
}
