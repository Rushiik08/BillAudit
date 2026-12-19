import mongoose from 'mongoose'
import Invoice from '../models/Invoice.js'
import Vendor from '../models/Vendor.js'
import { calculateBilling } from './billingCalculationService.js'
import { ApiError } from '../utils/apiError.js'

function toInvoiceDocument(input) {
  const calculated = calculateBilling(input.lineItems)
  return {
    invoiceNumber: input.invoiceNumber.trim(),
    invoiceNumberNormalized: input.invoiceNumber.trim().toLowerCase(),
    vendor: input.vendorId,
    invoiceDate: new Date(`${input.invoiceDate}T00:00:00.000Z`),
    dueDate: input.dueDate ? new Date(`${input.dueDate}T00:00:00.000Z`) : undefined,
    lineItems: input.lineItems.map((line, index) => ({
      description: line.description.trim(),
      quantity: String(line.quantity),
      unitPrice: String(line.unitPrice),
      discountPercentage: String(line.discountPercentage ?? 0),
      taxPercentage: String(line.taxPercentage ?? 0),
      calculated: calculated.lines[index],
    })),
    declaredAmounts: {
      subtotal: String(input.subtotal),
      taxAmount: String(input.taxAmount),
      discountAmount: String(input.discountAmount),
      grandTotal: String(input.grandTotal),
    },
    calculatedAmounts: {
      subtotal: calculated.subtotal,
      totalDiscount: calculated.totalDiscount,
      totalTax: calculated.totalTax,
      expectedGrandTotal: calculated.expectedGrandTotal,
    },
    notes: input.notes,
    auditStatus: 'pending',
  }
}

async function ensureVendorExists(vendorId) {
  if (!(await Vendor.exists({ _id: vendorId }))) {
    throw new ApiError(404, 'Vendor not found.')
  }
}

export async function createInvoice(input) {
  await ensureVendorExists(input.vendorId)
  return Invoice.create(toInvoiceDocument(input))
}

export async function listInvoices(vendorId) {
  if (vendorId) {
    if (!mongoose.isValidObjectId(vendorId)) throw new ApiError(400, 'Vendor ID is invalid.')
    await ensureVendorExists(vendorId)
    return Invoice.find({ vendor: vendorId }).sort({ invoiceDate: -1, _id: -1 })
  }
  return Invoice.find().sort({ invoiceDate: -1, _id: -1 })
}

export async function getInvoice(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  return invoice
}

export async function updateInvoice(id, input) {
  await ensureVendorExists(input.vendorId)
  const invoice = await Invoice.findByIdAndUpdate(id, toInvoiceDocument(input), {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  return invoice
}

export async function deleteInvoice(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  await invoice.deleteOne()
}
