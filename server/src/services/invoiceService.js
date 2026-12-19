import mongoose from 'mongoose'
import Invoice from '../models/Invoice.js'
import Vendor from '../models/Vendor.js'
import { calculateBilling } from './billingCalculationService.js'
import { detectDiscrepancies } from './discrepancyDetectionService.js'
import { ApiError } from '../utils/apiError.js'

function toInvoiceDocument(input) {
  const calculated = calculateBilling(input.lineItems)
  const invoice = {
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
  }
  const audit = detectDiscrepancies({
    lineItems: input.lineItems,
    declaredAmounts: invoice.declaredAmounts,
    calculatedAmounts: invoice.calculatedAmounts,
  })

  invoice.auditStatus = audit.status
  invoice.audit = {
    classification: audit.classification,
    signedGrandTotalDifference: audit.signedGrandTotalDifference,
    absoluteGrandTotalDifference: audit.absoluteGrandTotalDifference,
    discrepancies: audit.discrepancies,
    duplicateLineWarnings: audit.duplicateLineWarnings,
    auditedAt: audit.auditedAt,
  }
  return invoice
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

export async function listInvoices({ vendorId, auditStatus }) {
  const filter = {}
  if (vendorId) {
    if (!mongoose.isValidObjectId(vendorId)) throw new ApiError(400, 'Vendor ID is invalid.')
    await ensureVendorExists(vendorId)
    filter.vendor = vendorId
  }
  if (auditStatus) filter.auditStatus = auditStatus
  return Invoice.find(filter).sort({ invoiceDate: -1, _id: -1 })
}

export async function getInvoice(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  return invoice
}

export async function updateInvoice(id, input) {
  await ensureVendorExists(input.vendorId)
  const update = toInvoiceDocument(input)

  const invoice = await Invoice.findByIdAndUpdate(id, {
    $set: update,
    $unset: { resolutionNote: 1, resolvedAt: 1 },
  }, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  return invoice
}

export async function auditInvoice(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')

  const calculated = calculateBilling(invoice.lineItems.map((line) => ({
    description: line.description,
    quantity: line.quantity.toString(),
    unitPrice: line.unitPrice.toString(),
    discountPercentage: line.discountPercentage.toString(),
    taxPercentage: line.taxPercentage.toString(),
  })))
  invoice.lineItems.forEach((line, index) => {
    line.calculated = calculated.lines[index]
  })
  invoice.calculatedAmounts = {
    subtotal: calculated.subtotal,
    totalDiscount: calculated.totalDiscount,
    totalTax: calculated.totalTax,
    expectedGrandTotal: calculated.expectedGrandTotal,
  }

  const audit = detectDiscrepancies({
    lineItems: invoice.lineItems,
    declaredAmounts: invoice.declaredAmounts,
    calculatedAmounts: invoice.calculatedAmounts,
  })
  invoice.auditStatus = audit.status
  invoice.audit = {
    classification: audit.classification,
    signedGrandTotalDifference: audit.signedGrandTotalDifference,
    absoluteGrandTotalDifference: audit.absoluteGrandTotalDifference,
    discrepancies: audit.discrepancies,
    duplicateLineWarnings: audit.duplicateLineWarnings,
    auditedAt: audit.auditedAt,
  }
  invoice.resolutionNote = undefined
  invoice.resolvedAt = undefined
  await invoice.save()
  return invoice
}

export async function getInvoiceAudit(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  return invoice
}

export async function resolveInvoice(id, resolutionNote) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  if (invoice.auditStatus !== 'flagged') {
    throw new ApiError(409, 'Only flagged invoices can be resolved.')
  }
  invoice.auditStatus = 'resolved'
  invoice.resolutionNote = resolutionNote.trim()
  invoice.resolvedAt = new Date()
  await invoice.save()
  return invoice
}

export async function deleteInvoice(id) {
  const invoice = await Invoice.findById(id)
  if (!invoice) throw new ApiError(404, 'Invoice not found.')
  await invoice.deleteOne()
}
