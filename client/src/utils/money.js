const QUANTITY_SCALE = 1000n
const RATE_DENOMINATOR = 10000n

export function decimalToScaledInteger(value, decimalPlaces, label = 'Value') {
  const text = String(value ?? '')
  const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(text)
  if (!match) throw new TypeError(`${label} must be a decimal number.`)

  const fraction = match[3] || ''
  if (fraction.length > decimalPlaces) {
    throw new TypeError(`${label} supports at most ${decimalPlaces} decimal places.`)
  }
  const factor = 10n ** BigInt(decimalPlaces)
  const fractionValue = BigInt(
    (fraction + '0'.repeat(decimalPlaces)).slice(0, decimalPlaces) || '0',
  )
  const scaled = BigInt(match[2]) * factor + fractionValue
  return match[1] ? -scaled : scaled
}

export function scaledIntegerToDecimal(value, decimalPlaces = 2) {
  const negative = value < 0n
  const absolute = negative ? -value : value
  const factor = 10n ** BigInt(decimalPlaces)
  const whole = absolute / factor
  const fraction = String(absolute % factor).padStart(decimalPlaces, '0')
  return `${negative ? '-' : ''}${whole}${decimalPlaces ? `.${fraction}` : ''}`
}

export function roundHalfUp(numerator, denominator) {
  const sign = numerator < 0n ? -1n : 1n
  const magnitude = numerator < 0n ? -numerator : numerator
  return sign * ((magnitude + denominator / 2n) / denominator)
}

export function calculateInvoiceAmounts(lineItems) {
  if (!Array.isArray(lineItems) || !lineItems.length) {
    throw new TypeError('Add at least one line item.')
  }

  const calculatedLines = lineItems.map((line, index) => {
    const label = `Line ${index + 1}`
    const quantity = decimalToScaledInteger(line.quantity, 3, `${label} quantity`)
    const unitPrice = decimalToScaledInteger(line.unitPrice, 2, `${label} unit price`)
    const discountRate = decimalToScaledInteger(
      line.discountPercentage || '0',
      2,
      `${label} discount`,
    )
    const taxRate = decimalToScaledInteger(
      line.taxPercentage || '0',
      2,
      `${label} tax`,
    )

    if (quantity <= 0n) throw new TypeError(`${label} quantity must be greater than zero.`)
    if (unitPrice < 0n) throw new TypeError(`${label} unit price cannot be negative.`)
    if (discountRate < 0n || discountRate > 10000n) {
      throw new TypeError(`${label} discount must be between 0 and 100%.`)
    }
    if (taxRate < 0n || taxRate > 10000n) {
      throw new TypeError(`${label} tax must be between 0 and 100%.`)
    }

    const grossCents = roundHalfUp(unitPrice * quantity, QUANTITY_SCALE)
    const discountCents = roundHalfUp(grossCents * discountRate, RATE_DENOMINATOR)
    const taxableCents = grossCents - discountCents
    const taxCents = roundHalfUp(taxableCents * taxRate, RATE_DENOMINATOR)
    return {
      grossCents,
      discountCents,
      taxCents,
      finalCents: taxableCents + taxCents,
    }
  })

  const subtotalCents = calculatedLines.reduce((sum, line) => sum + line.grossCents, 0n)
  const discountCents = calculatedLines.reduce((sum, line) => sum + line.discountCents, 0n)
  const taxCents = calculatedLines.reduce((sum, line) => sum + line.taxCents, 0n)

  return {
    lines: calculatedLines.map((line) => ({
      grossAmount: scaledIntegerToDecimal(line.grossCents),
      discountAmount: scaledIntegerToDecimal(line.discountCents),
      taxAmount: scaledIntegerToDecimal(line.taxCents),
      finalAmount: scaledIntegerToDecimal(line.finalCents),
    })),
    subtotal: scaledIntegerToDecimal(subtotalCents),
    discountAmount: scaledIntegerToDecimal(discountCents),
    taxAmount: scaledIntegerToDecimal(taxCents),
    grandTotal: scaledIntegerToDecimal(subtotalCents - discountCents + taxCents),
  }
}

export function formatScaledCurrency(value) {
  const cents = typeof value === 'bigint' ? value : decimalToScaledInteger(value, 2, 'Amount')
  const negative = cents < 0n
  const absolute = negative ? -cents : cents
  const whole = new Intl.NumberFormat('en-IN').format(absolute / 100n)
  const fraction = String(absolute % 100n).padStart(2, '0')
  return `${negative ? '- ' : ''}₹${whole}.${fraction}`
}
