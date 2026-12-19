import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import healthRouter from './routes/healthRoutes.js'

dotenv.config()

const app = express()
const port = Number(process.env.PORT) || 5000
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

app.use(cors({ origin: clientOrigin }))
app.use(express.json())
app.use('/api/v1', healthRouter)

app.listen(port, () => {
  console.info(`BillAudit API listening on port ${port}.`)
})
