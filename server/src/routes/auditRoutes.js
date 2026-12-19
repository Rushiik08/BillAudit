import { Router } from 'express'
import { getAuditSummaryController } from '../controllers/auditController.js'

const auditRouter = Router()

auditRouter.get('/summary', getAuditSummaryController)

export default auditRouter
