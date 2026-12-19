import { apiRequest } from './client.js'

export const getVendors = ({ signal } = {}) =>
  apiRequest('/vendors', { signal })

export const getVendor = (id, { signal } = {}) =>
  apiRequest(`/vendors/${encodeURIComponent(id)}`, { signal })

export const createVendor = (vendor) =>
  apiRequest('/vendors', {
    method: 'POST',
    body: JSON.stringify(vendor),
  })

export const updateVendor = (id, vendor) =>
  apiRequest(`/vendors/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(vendor),
  })

export const deleteVendor = (id) =>
  apiRequest(`/vendors/${encodeURIComponent(id)}`, { method: 'DELETE' })
