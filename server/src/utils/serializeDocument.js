function serializeValue(value) {
  if (Array.isArray(value)) return value.map(serializeValue)
  if (!value || typeof value !== 'object') return value

  if (value._bsontype === 'Decimal128') return value.toString()
  if (value instanceof Date) return value.toISOString()
  if (value._bsontype === 'ObjectId') return value.toString()

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => key !== 'invoiceNumberNormalized')
      .map(([key, child]) => [key, serializeValue(child)]),
  )
}

export function serializeDocument(document) {
  return serializeValue(document.toObject())
}
