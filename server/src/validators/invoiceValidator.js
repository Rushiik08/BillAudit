import mongoose from 'mongoose'
import { ApiError } from '../utils/apiError.js'
import { decimalToScaledInteger } from '../utils/money.js'

const invoiceFields = new Set([
  'invoiceNumber',
  'vendorId',
  'invoiceDate',
  'dueDate',
  'lineItems',
  'subtotal',
  'taxAmount',
  'discountAmount',
  'grandTotal',
  'notes',
])

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function validateMoney(value, field) {
  try {
    const amount = decimalToScaledInteger(value, 2, field)
    if (amount < 0n) throw new Error()
  } catch {
    throw new ApiError(400, `${field} must be a non-negative amount with at most 2 decimal places.`)
  }
}

function validateLine(line, index) {
  if (!line || typeof line !== 'object' || Array.isArray(line)) {
    throw new ApiError(400, `Line item ${index + 1} must be an object.`)
  }
  const allowed = new Set(['description', 'quantity', 'unitPrice', 'discountPercentage', 'taxPercentage'])
  if (Object.keys(line).some((key) => !allowed.has(key))) {
    throw new ApiError(400, `Line item ${index + 1} contains an unsupported field.`)
  }
  if (typeof line.description !== 'string' || !line.description.trim()) {
    throw new ApiError(400, `Line item ${index + 1} description is required.`)
  }

  try {
    const quantity = decimalToScaledInteger(line.quantity, 3, `Line item ${index + 1} quantity`)
    const unitPrice = decimalToScaledInteger(line.unitPrice, 2, `Line item ${index + 1} unit price`)
    if (quantity <= 0n || unitPrice < 0n) throw new Error()
    for (const rateField of ['discountPercentage', 'taxPercentage']) {
      const rate = decimalToScaledInteger(line[rateField] ?? 0, 2, rateField)
      if (rate < 0n || rate > 10000n) throw new Error()
    }
  } catch {
    throw new ApiError(
      400,
      `Line item ${index + 1} has invalid quantity, price, or percentage values.`,
    )
  }
}

export function validateInvoiceInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new ApiError(400, 'Request body must be an object.')
  }
  if (Object.keys(input).some((key) => !invoiceFields.has(key))) {
    throw new ApiError(400, 'Invoice contains an unsupported field.')
  }
  if (partial) {
    throw new ApiError(400, 'Invoice updates must include the complete invoice payload.')
  }

  if (typeof input.invoiceNumber !== 'string' || !input.invoiceNumber.trim()) {
    throw new ApiError(400, 'Invoice number is required.')
  }
  if (!mongoose.isValidObjectId(input.vendorId)) throw new ApiError(400, 'Vendor ID is invalid.')
  if (!isValidDate(input.invoiceDate)) throw new ApiError(400, 'Invoice date must be a valid ISO date.')
  if (input.dueDate !== undefined && input.dueDate !== null && !isValidDate(input.dueDate)) {
    throw new ApiError(400, 'Due date must be a valid ISO date.')
  }
  if (!Array.isArray(input.lineItems) || input.lineItems.length === 0) {
    throw new ApiError(400, 'At least one invoice line item is required.')
  }
  input.lineItems.forEach(validateLine)

  for (const field of ['subtotal', 'taxAmount', 'discountAmount', 'grandTotal']) {
    if (input[field] === undefined) throw new ApiError(400, `Declared ${field} is required.`)
    validateMoney(input[field], field)
  }
  if (input.notes !== undefined && typeof input.notes !== 'string') {
    throw new ApiError(400, 'Invoice notes must be a string.')
  }

  return input
}
