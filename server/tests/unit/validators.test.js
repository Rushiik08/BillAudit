import test from 'node:test'
import assert from 'node:assert/strict'
import { validateInvoiceInput } from '../../src/validators/invoiceValidator.js'
import { validateVendorInput } from '../../src/validators/vendorValidator.js'

test('validates required vendor name and optional fields', () => {
  assert.throws(() => validateVendorInput({}), /Vendor name is required/)
  assert.deepEqual(validateVendorInput({ name: 'Acme', email: 'accounts@example.com' }), {
    name: 'Acme',
    email: 'accounts@example.com',
  })
  assert.throws(
    () => validateVendorInput({ name: 'Acme', gstin: 'not-a-gstin' }),
    /GSTIN must contain 15 alphanumeric characters/,
  )
})

test('validates invoice required fields, ISO dates, and line items', () => {
  const valid = {
    invoiceNumber: 'INV-001',
    vendorId: '507f1f77bcf86cd799439011',
    invoiceDate: '2026-01-15',
    lineItems: [{ description: 'Service', quantity: '1.25', unitPrice: '10.00' }],
    subtotal: '12.50',
    taxAmount: '0.00',
    discountAmount: '0.00',
    grandTotal: '12.50',
  }

  assert.equal(validateInvoiceInput(valid), valid)
  assert.throws(
    () => validateInvoiceInput({ ...valid, invoiceDate: '2026-02-30' }),
    /valid ISO date/,
  )
  assert.throws(
    () => validateInvoiceInput({ ...valid, lineItems: [] }),
    /At least one invoice line item/,
  )
  assert.throws(
    () =>
      validateInvoiceInput({
        ...valid,
        lineItems: [{ description: 'Service', quantity: '1', unitPrice: '2', taxPercentage: '101' }],
      }),
    /invalid quantity, price, or percentage/,
  )
  assert.throws(
    () => validateInvoiceInput({ ...valid, vendorId: 'invalid' }),
    /Vendor ID is invalid/,
  )
})
