export function formatCurrency(value) {
  const source = String(value ?? '0')
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(source)
  if (!match) return '₹—'

  const [, sign, whole, fraction = ''] = match
  const groupedWhole = new Intl.NumberFormat('en-IN').format(BigInt(whole))
  const decimals = `${fraction}00`.slice(0, 2)
  return `${sign ? '- ' : ''}₹${groupedWhole}.${decimals}`
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(date)
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date)
}

export function getVendorName(vendorId, vendors = []) {
  const id = typeof vendorId === 'string' ? vendorId : vendorId?._id
  return vendors.find((vendor) => vendor._id === id)?.name || 'Unknown vendor'
}
