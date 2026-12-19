import { Router } from 'express'
import {
  getInvoiceById,
  getInvoices,
  postInvoice,
  putInvoice,
  removeInvoice,
} from '../controllers/invoiceController.js'

const invoiceRouter = Router()

invoiceRouter.route('/').get(getInvoices).post(postInvoice)
invoiceRouter
  .route('/:id')
  .get(getInvoiceById)
  .put(putInvoice)
  .delete(removeInvoice)

export default invoiceRouter
