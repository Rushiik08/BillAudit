import assert from 'node:assert/strict'
import test from 'node:test'
import {
  calculateInvoiceAmounts,
  decimalToScaledInteger,
  formatScaledCurrency,
} from '../src/utils/money.js'

test('calculates the assessment overbilling example with discount before tax', () => {
  const amounts = calculateInvoiceAmounts([
    {
      description: 'Assessment item',
      quantity: '2',
      unitPrice: '1000.00',
      discountPercentage: '10',
      taxPercentage: '18',
    },
  ])

  assert.equal(amounts.subtotal, '2000.00')
  assert.equal(amounts.discountAmount, '200.00')
  assert.equal(amounts.taxAmount, '324.00')
  assert.equal(amounts.grandTotal, '2124.00')
  assert.equal(amounts.lines[0].finalAmount, '2124.00')
})

test('formats a negative signed difference without floating-point conversion', () => {
  const signedCents =
    decimalToScaledInteger('2000.00', 2, 'Declared total') -
    decimalToScaledInteger('2124.00', 2, 'Calculated total')

  assert.equal(signedCents, -12400n)
  assert.equal(formatScaledCurrency(signedCents), '- ₹124.00')
})

test('rounds half-cent line products half up to one cent', () => {
  const amounts = calculateInvoiceAmounts([
    {
      description: 'Fractional quantity',
      quantity: '0.125',
      unitPrice: '0.04',
      discountPercentage: '0',
      taxPercentage: '0',
    },
  ])

  assert.equal(amounts.subtotal, '0.01')
  assert.equal(amounts.grandTotal, '0.01')
})

test('rejects precision beyond supported quantity and money scales', () => {
  assert.throws(
    () => calculateInvoiceAmounts([{
      description: 'Too precise quantity',
      quantity: '1.0001',
      unitPrice: '1.00',
      discountPercentage: '0',
      taxPercentage: '0',
    }]),
    /at most 3 decimal places/,
  )
  assert.throws(
    () => calculateInvoiceAmounts([{
      description: 'Too precise price',
      quantity: '1',
      unitPrice: '1.001',
      discountPercentage: '0',
      taxPercentage: '0',
    }]),
    /at most 2 decimal places/,
  )
})

test('rejects rates outside the backend supported range', () => {
  assert.throws(
    () => calculateInvoiceAmounts([{
      description: 'Invalid rate',
      quantity: '1',
      unitPrice: '1.00',
      discountPercentage: '100.01',
      taxPercentage: '0',
    }]),
    /between 0 and 100%/,
  )
})
