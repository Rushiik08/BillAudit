import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBilling } from '../../src/services/billingCalculationService.js'

test('calculates gross, discount before tax, tax, and invoice totals with half-up cents', () => {
  const result = calculateBilling([
    {
      quantity: '2.5',
      unitPrice: '10.00',
      discountPercentage: '10',
      taxPercentage: '5',
    },
  ])

  assert.deepEqual(result.lines[0], {
    grossAmount: '25.00',
    discountAmount: '2.50',
    taxableAmount: '22.50',
    taxAmount: '1.13',
    finalAmount: '23.63',
  })
  assert.equal(result.subtotal, '25.00')
  assert.equal(result.totalDiscount, '2.50')
  assert.equal(result.totalTax, '1.13')
  assert.equal(result.expectedGrandTotal, '23.63')
})

test('rounds a half-cent discount upward at the line stage', () => {
  const result = calculateBilling([
    {
      quantity: '1',
      unitPrice: '0.05',
      discountPercentage: '50',
      taxPercentage: '50',
    },
  ])

  assert.deepEqual(result.lines[0], {
    grossAmount: '0.05',
    discountAmount: '0.03',
    taxableAmount: '0.02',
    taxAmount: '0.01',
    finalAmount: '0.03',
  })
})

test('rejects invalid quantity, precision, and percentage values', () => {
  assert.throws(() => calculateBilling([{ quantity: '0', unitPrice: '1' }]), /quantity must be positive/)
  assert.throws(() => calculateBilling([{ quantity: '1', unitPrice: '-1' }]), /unit price cannot be negative/)
  assert.throws(
    () => calculateBilling([{ quantity: '1', unitPrice: '1', taxPercentage: '100.01' }]),
    /tax percentage must be from 0 to 100/,
  )
  assert.throws(
    () => calculateBilling([{ quantity: '1.0001', unitPrice: '1' }]),
    /at most 3 decimal places/,
  )
})
