import { ApiError } from '../utils/apiError.js'

const allowedFields = new Set(['name', 'email', 'phoneNumber', 'gstin', 'address'])

export function validateVendorInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'Request body must be an object.')
  }

  for (const key of Object.keys(input)) {
    if (!allowedFields.has(key)) throw new ApiError(400, `Unknown vendor field: ${key}.`)
  }

  if (!partial && (typeof input.name !== 'string' || !input.name.trim())) {
    throw new ApiError(400, 'Vendor name is required.')
  }

  if (input.name !== undefined && (typeof input.name !== 'string' || !input.name.trim())) {
    throw new ApiError(400, 'Vendor name must be a non-empty string.')
  }
  if (input.email !== undefined && input.email !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
    throw new ApiError(400, 'Vendor email is invalid.')
  }
  if (input.phoneNumber !== undefined && typeof input.phoneNumber !== 'string') {
    throw new ApiError(400, 'Vendor phone number must be a string.')
  }
  if (input.gstin !== undefined && input.gstin !== '' && !/^[0-9A-Z]{15}$/i.test(input.gstin)) {
    throw new ApiError(400, 'Vendor GSTIN must contain 15 alphanumeric characters.')
  }
  if (input.address !== undefined && typeof input.address !== 'string') {
    throw new ApiError(400, 'Vendor address must be a string.')
  }

  return input
}
