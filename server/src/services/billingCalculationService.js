import {
  decimalToScaledInteger,
  moneyToDecimal,
  roundHalfUp,
} from '../utils/money.js'

const QUANTITY_SCALE = 1000
const RATE_SCALE = 100
const RATE_DENOMINATOR = 10000n

export function calculateBilling(lines) {
  const calculatedLines = lines.map((line, index) => {
    const quantity = decimalToScaledInteger(
      line.quantity,
      3,
      `Line ${index + 1} quantity`,
    )
    const unitPrice = decimalToScaledInteger(
      line.unitPrice,
      2,
      `Line ${index + 1} unit price`,
    )
    const discountRate = decimalToScaledInteger(
      line.discountPercentage ?? 0,
      2,
      `Line ${index + 1} discount percentage`,
    )
    const taxRate = decimalToScaledInteger(
      line.taxPercentage ?? 0,
      2,
      `Line ${index + 1} tax percentage`,
    )

    if (quantity <= 0n) throw new RangeError(`Line ${index + 1} quantity must be positive.`)
    if (unitPrice < 0n) throw new RangeError(`Line ${index + 1} unit price cannot be negative.`)
    if (discountRate < 0n || discountRate > 100n * BigInt(RATE_SCALE)) {
      throw new RangeError(`Line ${index + 1} discount percentage must be from 0 to 100.`)
    }
    if (taxRate < 0n || taxRate > 100n * BigInt(RATE_SCALE)) {
      throw new RangeError(`Line ${index + 1} tax percentage must be from 0 to 100.`)
    }

    const grossCents = roundHalfUp(unitPrice * quantity, BigInt(QUANTITY_SCALE))
    const discountCents = roundHalfUp(grossCents * discountRate, RATE_DENOMINATOR)
    const taxableCents = grossCents - discountCents
    const taxCents = roundHalfUp(taxableCents * taxRate, RATE_DENOMINATOR)
    const finalCents = taxableCents + taxCents

    return {
      grossAmount: moneyToDecimal(grossCents),
      discountAmount: moneyToDecimal(discountCents),
      taxableAmount: moneyToDecimal(taxableCents),
      taxAmount: moneyToDecimal(taxCents),
      finalAmount: moneyToDecimal(finalCents),
    }
  })

  const subtotalCents = calculatedLines.reduce(
    (total, line) => total + decimalToScaledInteger(line.grossAmount, 2, 'Gross amount'),
    0n,
  )
  const discountCents = calculatedLines.reduce(
    (total, line) => total + decimalToScaledInteger(line.discountAmount, 2, 'Discount amount'),
    0n,
  )
  const taxCents = calculatedLines.reduce(
    (total, line) => total + decimalToScaledInteger(line.taxAmount, 2, 'Tax amount'),
    0n,
  )

  return {
    lines: calculatedLines,
    subtotal: moneyToDecimal(subtotalCents),
    totalDiscount: moneyToDecimal(discountCents),
    totalTax: moneyToDecimal(taxCents),
    expectedGrandTotal: moneyToDecimal(subtotalCents - discountCents + taxCents),
  }
}
