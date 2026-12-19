import { getAuditSummary } from '../services/auditSummaryService.js'

export async function getAuditSummaryController(_request, response) {
  const summary = await getAuditSummary()
  response.json({ success: true, data: summary })
}
