const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL

export const API_BASE_URL = (
  configuredBaseUrl || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export async function apiRequest(path, { signal, ...options } = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(
      'Could not reach the BillAudit API. Check that the backend is running.',
    )
  }

  let body
  try {
    body = await response.json()
  } catch {
    throw new ApiError(
      'The BillAudit API returned an unreadable response.',
      response.status,
    )
  }

  if (!response.ok || body?.success === false) {
    throw new ApiError(
      body?.error?.message || `Request failed with status ${response.status}.`,
      response.status,
      body?.error?.details ?? null,
    )
  }

  return body && Object.hasOwn(body, 'data') ? body.data : body
}

export function getHealth(signal) {
  return apiRequest('/health', { signal })
}
