import {
  auditInvoice,
  createInvoice,
  deleteInvoice,
  getInvoiceAudit,
  getInvoice,
  listInvoices,
  resolveInvoice,
  updateInvoice,
} from '../services/invoiceService.js'
import { serializeDocument } from '../utils/serializeDocument.js'
import { ApiError } from '../utils/apiError.js'
import { validateInvoiceInput } from '../validators/invoiceValidator.js'

function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new ApiError(400, 'Invoice ID is invalid.')
}

export async function postInvoice(request, response) {
  const invoice = await createInvoice(validateInvoiceInput(request.body))
  response.status(201).json({ success: true, data: serializeDocument(invoice) })
}

export async function getInvoices(request, response) {
  const allowedStatuses = new Set(['pending', 'verified', 'flagged', 'resolved'])
  const { vendorId, auditStatus } = request.query
  if (Object.keys(request.query).some((key) => key !== 'vendorId' && key !== 'auditStatus')) {
    throw new ApiError(400, 'Unsupported invoice filter.')
  }
  if (Array.isArray(vendorId) || Array.isArray(auditStatus)) {
    throw new ApiError(400, 'Invoice filters must be provided once.')
  }
  if (auditStatus && !allowedStatuses.has(auditStatus)) {
    throw new ApiError(400, 'Audit status filter is invalid.')
  }
  const invoices = await listInvoices({ vendorId, auditStatus })
  response.json({ success: true, data: invoices.map(serializeDocument) })
}

export async function getInvoiceById(request, response) {
  validateId(request.params.id)
  const invoice = await getInvoice(request.params.id)
  response.json({ success: true, data: serializeDocument(invoice) })
}

export async function putInvoice(request, response) {
  validateId(request.params.id)
  const invoice = await updateInvoice(
    request.params.id,
    validateInvoiceInput(request.body),
  )
  response.json({ success: true, data: serializeDocument(invoice) })
}

export async function removeInvoice(request, response) {
  validateId(request.params.id)
  await deleteInvoice(request.params.id)
  response.json({ success: true, data: { id: request.params.id, deleted: true } })
}

function auditResponse(invoice) {
  return {
    auditStatus: invoice.auditStatus,
    audit: invoice.audit ? serializeDocument(invoice).audit : null,
    resolution: invoice.resolutionNote
      ? {
          note: invoice.resolutionNote,
          resolvedAt: invoice.resolvedAt,
        }
      : null,
  }
}

export async function postInvoiceAudit(request, response) {
  validateId(request.params.id)
  const invoice = await auditInvoice(request.params.id)
  response.json({ success: true, data: auditResponse(invoice) })
}

export async function getInvoiceAuditById(request, response) {
  validateId(request.params.id)
  const invoice = await getInvoiceAudit(request.params.id)
  response.json({ success: true, data: auditResponse(invoice) })
}

export async function patchInvoiceResolution(request, response) {
  validateId(request.params.id)
  const body = request.body
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body) ||
    Object.keys(body).some((key) => key !== 'resolutionNote') ||
    typeof body.resolutionNote !== 'string' ||
    !body.resolutionNote.trim()
  ) {
    throw new ApiError(400, 'A non-empty resolutionNote is required.')
  }

  const invoice = await resolveInvoice(request.params.id, body.resolutionNote)
  response.json({ success: true, data: auditResponse(invoice) })
}
