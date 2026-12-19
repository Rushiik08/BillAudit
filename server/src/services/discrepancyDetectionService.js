import { decimalToScaledInteger, moneyToDecimal } from '../utils/money.js'

const DISCREPANCY_FIELDS = [
  {
    code: 'SUBTOTAL_MISMATCH',
    field: 'subtotal',
    declaredPath: 'declaredAmounts.subtotal',
    expectedPath: 'calculatedAmounts.subtotal',
    label: 'subtotal',
  },
  {
    code: 'DISCOUNT_MISMATCH',
    field: 'discountAmount',
    declaredPath: 'declaredAmounts.discountAmount',
    expectedPath: 'calculatedAmounts.totalDiscount',
    label: 'discount',
  },
  {
    code: 'TAX_MISMATCH',
    field: 'taxAmount',
    declaredPath: 'declaredAmounts.taxAmount',
    expectedPath: 'calculatedAmounts.totalTax',
    label: 'tax',
  },
  {
    code: 'GRAND_TOTAL_MISMATCH',
    field: 'grandTotal',
    declaredPath: 'declaredAmounts.grandTotal',
    expectedPath: 'calculatedAmounts.expectedGrandTotal',
    label: 'grand total',
  },
]

function valueAt(object, path) {
  return path.split('.').reduce((value, key) => value?.[key], object)
}

function toCents(value, label) {
  if (value === undefined || value === null) {
    throw new TypeError(`${label} is required for discrepancy detection.`)
  }
  return decimalToScaledInteger(value.toString(), 2, label)
}

function normalizeDescription(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en-US')
}

function lineSignature(line) {
  const description = normalizeDescription(String(line.description ?? ''))
  const quantity = decimalToScaledInteger(line.quantity, 3, 'Quantity').toString()
  const unitPrice = decimalToScaledInteger(line.unitPrice, 2, 'Unit price').toString()
  const discount = decimalToScaledInteger(line.discountPercentage ?? 0, 2, 'Discount rate').toString()
  const tax = decimalToScaledInteger(line.taxPercentage ?? 0, 2, 'Tax rate').toString()
  return { signature: JSON.stringify([description, quantity, unitPrice, discount, tax]), description }
}

function detectDuplicateLines(lineItems) {
  const firstBySignature = new Map()
  const warnings = []

  lineItems.forEach((line, index) => {
    const { signature, description } = lineSignature(line)
    if (firstBySignature.has(signature)) {
      const firstIndex = firstBySignature.get(signature)
      warnings.push({
        code: 'POTENTIAL_DUPLICATE_LINE_ITEM',
        lineIndices: [firstIndex, index],
        normalizedDescription: description,
        explanation: `Line items ${firstIndex + 1} and ${index + 1} have matching descriptions and billing inputs; review whether both are intended.`,
      })
    } else {
      firstBySignature.set(signature, index)
    }
  })

  return warnings
}

export function detectDiscrepancies(invoice) {
  const discrepancies = DISCREPANCY_FIELDS.flatMap((definition) => {
    const declaredCents = toCents(valueAt(invoice, definition.declaredPath), `Declared ${definition.label}`)
    const expectedCents = toCents(valueAt(invoice, definition.expectedPath), `Expected ${definition.label}`)
    const differenceCents = declaredCents - expectedCents

    if (differenceCents === 0n) return []

    return [{
      code: definition.code,
      field: definition.field,
      declaredAmount: moneyToDecimal(declaredCents),
      expectedAmount: moneyToDecimal(expectedCents),
      signedDifference: moneyToDecimal(differenceCents),
      absoluteDifference: moneyToDecimal(differenceCents < 0n ? -differenceCents : differenceCents),
      explanation: `Declared ${definition.label} is ${moneyToDecimal(differenceCents < 0n ? -differenceCents : differenceCents)} ${differenceCents > 0n ? 'higher' : 'lower'} than the calculated ${definition.label}.`,
    }]
  })

  const declaredGrandTotal = toCents(invoice.declaredAmounts.grandTotal, 'Declared grand total')
  const expectedGrandTotal = toCents(
    invoice.calculatedAmounts.expectedGrandTotal,
    'Expected grand total',
  )
  const signedGrandTotalDifference = declaredGrandTotal - expectedGrandTotal
  const duplicateLineWarnings = detectDuplicateLines(invoice.lineItems)

  return {
    status: discrepancies.length === 0 && duplicateLineWarnings.length === 0 ? 'verified' : 'flagged',
    classification:
      signedGrandTotalDifference > 0n
        ? 'overbilling'
        : signedGrandTotalDifference < 0n
          ? 'underbilling'
          : 'matched',
    signedGrandTotalDifference: moneyToDecimal(signedGrandTotalDifference),
    absoluteGrandTotalDifference: moneyToDecimal(
      signedGrandTotalDifference < 0n ? -signedGrandTotalDifference : signedGrandTotalDifference,
    ),
    discrepancies,
    duplicateLineWarnings,
    auditedAt: new Date(),
  }
}
