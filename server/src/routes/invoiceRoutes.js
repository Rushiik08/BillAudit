import { Router } from 'express'
import {
  getInvoiceById,
  getInvoiceAuditById,
  getInvoices,
  postInvoice,
  postInvoiceAudit,
  patchInvoiceResolution,
  putInvoice,
  removeInvoice,
} from '../controllers/invoiceController.js'

const invoiceRouter = Router()

invoiceRouter.post('/:id/audit', postInvoiceAudit)
invoiceRouter.get('/:id/audit', getInvoiceAuditById)
invoiceRouter.patch('/:id/resolve', patchInvoiceResolution)
invoiceRouter.route('/').get(getInvoices).post(postInvoice)
invoiceRouter
  .route('/:id')
  .get(getInvoiceById)
  .put(putInvoice)
  .delete(removeInvoice)

export default invoiceRouter
