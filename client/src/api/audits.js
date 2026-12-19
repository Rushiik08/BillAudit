import { apiRequest } from './client.js'

export const getAuditSummary = ({ signal } = {}) =>
  apiRequest('/audits/summary', { signal })

export const getInvoiceAudit = (id, { signal } = {}) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}/audit`, { signal })

export const runInvoiceAudit = (id) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}/audit`, { method: 'POST' })

export const resolveInvoice = (id, resolutionNote) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}/resolve`, {
    method: 'PATCH',
    body: JSON.stringify({ resolutionNote }),
  })
