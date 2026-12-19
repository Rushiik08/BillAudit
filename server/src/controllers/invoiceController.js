import {
  createInvoice,
  deleteInvoice,
  getInvoice,
  listInvoices,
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
  const invoices = await listInvoices(request.query.vendorId)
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
