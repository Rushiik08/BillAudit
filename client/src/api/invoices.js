import { apiRequest } from './client.js'

export function getInvoices(filters = {}, { signal } = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value) query.set(key, value)
  }
  const suffix = query.size ? `?${query.toString()}` : ''
  return apiRequest(`/invoices${suffix}`, { signal })
}

export const getInvoice = (id, { signal } = {}) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}`, { signal })

export const createInvoice = (invoice) =>
  apiRequest('/invoices', {
    method: 'POST',
    body: JSON.stringify(invoice),
  })

export const updateInvoice = (id, invoice) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(invoice),
  })

export const deleteInvoice = (id) =>
  apiRequest(`/invoices/${encodeURIComponent(id)}`, { method: 'DELETE' })
