import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBilling } from '../../src/services/billingCalculationService.js'
import { detectDiscrepancies } from '../../src/services/discrepancyDetectionService.js'

function makeInvoice({
  subtotal = '2000.00',
  discountAmount = '200.00',
  taxAmount = '324.00',
  grandTotal = '2124.00',
  lineItems = [{
    description: 'Service',
    quantity: '2',
    unitPrice: '1000.00',
    discountPercentage: '10',
    taxPercentage: '18',
  }],
} = {}) {
  const calculated = calculateBilling(lineItems)
  return {
    lineItems,
    declaredAmounts: { subtotal, discountAmount, taxAmount, grandTotal },
    calculatedAmounts: {
      subtotal: calculated.subtotal,
      totalDiscount: calculated.totalDiscount,
      totalTax: calculated.totalTax,
      expectedGrandTotal: calculated.expectedGrandTotal,
    },
  }
}

test('matches a correct invoice and classifies its billing as matched', () => {
  const result = detectDiscrepancies(makeInvoice())
  assert.equal(result.status, 'verified')
  assert.equal(result.classification, 'matched')
  assert.deepEqual(result.discrepancies, [])
  assert.equal(result.signedGrandTotalDifference, '0.00')
})

test('detects the independently verified overbilling example', () => {
  const result = detectDiscrepancies(makeInvoice({ grandTotal: '2250.00' }))
  assert.equal(result.status, 'flagged')
  assert.equal(result.classification, 'overbilling')
  assert.equal(result.signedGrandTotalDifference, '126.00')
  assert.equal(result.absoluteGrandTotalDifference, '126.00')
  assert.equal(result.discrepancies[0].code, 'GRAND_TOTAL_MISMATCH')
  assert.match(result.discrepancies[0].explanation, /126\.00/)
})

test('classifies underbilling with a negative signed grand-total difference', () => {
  const result = detectDiscrepancies(makeInvoice({ grandTotal: '2100.00' }))
  assert.equal(result.classification, 'underbilling')
  assert.equal(result.signedGrandTotalDifference, '-24.00')
  assert.equal(result.absoluteGrandTotalDifference, '24.00')
})

test('detects subtotal, discount, tax and multiple mismatches independently', () => {
  const subtotal = detectDiscrepancies(makeInvoice({ subtotal: '1999.99' }))
  assert.deepEqual(subtotal.discrepancies.map(({ code }) => code), ['SUBTOTAL_MISMATCH'])

  const discount = detectDiscrepancies(makeInvoice({ discountAmount: '199.00' }))
  assert.deepEqual(discount.discrepancies.map(({ code }) => code), ['DISCOUNT_MISMATCH'])

  const tax = detectDiscrepancies(makeInvoice({ taxAmount: '300.00' }))
  assert.deepEqual(tax.discrepancies.map(({ code }) => code), ['TAX_MISMATCH'])

  const multiple = detectDiscrepancies(
    makeInvoice({ subtotal: '1999.99', discountAmount: '199.00', taxAmount: '300.00' }),
  )
  assert.deepEqual(multiple.discrepancies.map(({ code }) => code), [
    'SUBTOTAL_MISMATCH',
    'DISCOUNT_MISMATCH',
    'TAX_MISMATCH',
  ])
})

test('flags component mismatches even when grand total matches', () => {
  const result = detectDiscrepancies(
    makeInvoice({ subtotal: '1999.99', grandTotal: '2124.00' }),
  )
  assert.equal(result.status, 'flagged')
  assert.equal(result.classification, 'matched')
  assert.equal(result.discrepancies[0].code, 'SUBTOTAL_MISMATCH')
})

test('reports normalized repeated line items as warnings without altering totals', () => {
  const lines = [
    { description: '  Consulting   Service ', quantity: '1', unitPrice: '25.00', discountPercentage: '0', taxPercentage: '5' },
    { description: 'consulting service', quantity: '1', unitPrice: '25.00', discountPercentage: '0', taxPercentage: '5' },
  ]
  const result = detectDiscrepancies(makeInvoice({
    subtotal: '50.00',
    discountAmount: '0.00',
    taxAmount: '2.50',
    grandTotal: '52.50',
    lineItems: lines,
  }))

  assert.equal(result.status, 'flagged')
  assert.equal(result.duplicateLineWarnings.length, 1)
  assert.deepEqual(result.duplicateLineWarnings[0].lineIndices, [0, 1])
})

test('treats a one-cent difference as a mismatch and does not double-count exposure', () => {
  const result = detectDiscrepancies(
    makeInvoice({ subtotal: '2000.01', taxAmount: '324.01', grandTotal: '2125.00' }),
  )
  assert.deepEqual(result.discrepancies.map(({ code }) => code), [
    'SUBTOTAL_MISMATCH',
    'TAX_MISMATCH',
    'GRAND_TOTAL_MISMATCH',
  ])
  assert.equal(result.signedGrandTotalDifference, '1.00')
  assert.equal(
    result.discrepancies.reduce((total, item) => {
      const [whole, fraction] = item.absoluteDifference.split('.')
      return total + BigInt(whole) * 100n + BigInt(fraction)
    }, 0n),
    102n,
  )
  assert.equal(result.absoluteGrandTotalDifference, '1.00')
})
