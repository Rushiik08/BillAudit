import { getDatabaseStatus } from '../config/database.js'

export function getHealth(_request, response) {
  const database = getDatabaseStatus()
  const healthy = database === 'connected'

  response.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'degraded',
    service: 'BillAudit API',
    database,
  })
}
