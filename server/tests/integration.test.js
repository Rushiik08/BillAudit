import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDatabase } from '../src/config/database.js'
import { createApp } from '../src/app.js'

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) })

const marker = `phase3-${randomUUID()}`
const vendorIds = new Set()
const invoiceIds = new Set()
let server
let baseUrl

before(async () => {
  await connectDatabase()
  server = createServer(createApp())
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`
}, { timeout: 120000 })

after(async () => {
  if (mongoose.connection.readyState === 1) {
    if (invoiceIds.size) {
      await mongoose.connection.collection('invoices').deleteMany({
        _id: { $in: [...invoiceIds].map((id) => new mongoose.Types.ObjectId(id)) },
      })
    }
    if (vendorIds.size) {
      await mongoose.connection.collection('vendors').deleteMany({
        _id: { $in: [...vendorIds].map((id) => new mongoose.Types.ObjectId(id)) },
      })
    }
  }

  if (server?.listening) await new Promise((resolve) => server.close(resolve))
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}, { timeout: 120000 })

async function request(path, { method = 'GET', body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  })
  return { response, payload: await response.json() }
}

test('health endpoint reports connected database', async () => {
  const { response, payload } = await request('/health')
  assert.equal(response.status, 200)
  assert.equal(payload.database, 'connected')
  assert.equal(payload.status, 'ok')
})

test('vendor and invoice APIs validate, calculate, prevent duplicates, and clean up records', async () => {
  const createdVendor = await request('/vendors', {
    method: 'POST',
    body: { name: marker, email: 'billing@example.test' },
  })
  assert.equal(createdVendor.response.status, 201)
  const vendorId = createdVendor.payload.data._id
  vendorIds.add(vendorId)

  const secondVendorResult = await request('/vendors', {
    method: 'POST',
    body: { name: `${marker}-second` },
  })
  assert.equal(secondVendorResult.response.status, 201)
  const secondVendorId = secondVendorResult.payload.data._id
  vendorIds.add(secondVendorId)

  const listedVendors = await request('/vendors')
  assert.equal(listedVendors.response.status, 200)
  assert.ok(listedVendors.payload.data.some((vendor) => vendor._id === vendorId))

  const gotVendor = await request(`/vendors/${vendorId}`)
  assert.equal(gotVendor.response.status, 200)
  assert.equal(gotVendor.payload.data.name, marker)

  const updatedVendor = await request(`/vendors/${vendorId}`, {
    method: 'PATCH',
    body: { phoneNumber: '5550100' },
  })
  assert.equal(updatedVendor.response.status, 200)
  assert.equal(updatedVendor.payload.data.phoneNumber, '5550100')

  const invoiceBody = {
    invoiceNumber: `${marker}-INV`,
    vendorId,
    invoiceDate: '2026-03-20',
    dueDate: '2026-04-20',
    lineItems: [
      {
        description: 'Consulting',
        quantity: '2',
        unitPrice: '50.00',
        discountPercentage: '10',
        taxPercentage: '5',
      },
    ],
    subtotal: '100.00',
    taxAmount: '4.50',
    discountAmount: '10.00',
    grandTotal: '94.50',
    notes: marker,
  }

  const createdInvoice = await request('/invoices', { method: 'POST', body: invoiceBody })
  assert.equal(createdInvoice.response.status, 201)
  const invoiceId = createdInvoice.payload.data._id
  invoiceIds.add(invoiceId)
  assert.equal(createdInvoice.payload.data.calculatedAmounts.expectedGrandTotal, '94.50')
  assert.equal(createdInvoice.payload.data.declaredAmounts.grandTotal, '94.50')
  assert.equal(createdInvoice.payload.data.auditStatus, 'pending')

  const duplicate = await request('/invoices', { method: 'POST', body: invoiceBody })
  assert.equal(duplicate.response.status, 409)

  const sameNumberDifferentVendor = await request('/invoices', {
    method: 'POST',
    body: { ...invoiceBody, vendorId: secondVendorId },
  })
  assert.equal(sameNumberDifferentVendor.response.status, 201)
  const secondInvoiceId = sameNumberDifferentVendor.payload.data._id
  invoiceIds.add(secondInvoiceId)

  const invoices = await request(`/invoices?vendorId=${vendorId}`)
  assert.equal(invoices.response.status, 200)
  assert.ok(invoices.payload.data.some((invoice) => invoice._id === invoiceId))

  const gotInvoice = await request(`/invoices/${invoiceId}`)
  assert.equal(gotInvoice.response.status, 200)

  const updatedInvoice = await request(`/invoices/${invoiceId}`, {
    method: 'PUT',
    body: { ...invoiceBody, notes: `${marker}-updated` },
  })
  assert.equal(updatedInvoice.response.status, 200)
  assert.equal(updatedInvoice.payload.data.notes, `${marker}-updated`)
  assert.equal(updatedInvoice.payload.data.declaredAmounts.grandTotal, '94.50')

  const invalidInvoice = await request('/invoices', {
    method: 'POST',
    body: { ...invoiceBody, vendorId: '507f1f77bcf86cd799439099' },
  })
  assert.equal(invalidInvoice.response.status, 404)

  const invalidId = await request('/vendors/not-an-id')
  assert.equal(invalidId.response.status, 400)
  const missingVendor = await request('/vendors/507f1f77bcf86cd799439099')
  assert.equal(missingVendor.response.status, 404)
  const missingInvoice = await request('/invoices/507f1f77bcf86cd799439099')
  assert.equal(missingInvoice.response.status, 404)
  const unknownRoute = await request('/unknown')
  assert.equal(unknownRoute.response.status, 404)

  const protectedDelete = await request(`/vendors/${vendorId}`, { method: 'DELETE' })
  assert.equal(protectedDelete.response.status, 409)

  for (const id of [invoiceId, secondInvoiceId]) {
    const deleted = await request(`/invoices/${id}`, { method: 'DELETE' })
    assert.equal(deleted.response.status, 200)
    invoiceIds.delete(id)
  }

  const deletedVendor = await request(`/vendors/${vendorId}`, { method: 'DELETE' })
  assert.equal(deletedVendor.response.status, 200)
  vendorIds.delete(vendorId)
  const deletedSecondVendor = await request(`/vendors/${secondVendorId}`, { method: 'DELETE' })
  assert.equal(deletedSecondVendor.response.status, 200)
  vendorIds.delete(secondVendorId)
})
