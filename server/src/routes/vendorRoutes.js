import { Router } from 'express'
import {
  getVendorById,
  getVendors,
  patchVendor,
  postVendor,
  removeVendor,
} from '../controllers/vendorController.js'

const vendorRouter = Router()

vendorRouter.route('/').get(getVendors).post(postVendor)
vendorRouter
  .route('/:id')
  .get(getVendorById)
  .patch(patchVendor)
  .delete(removeVendor)

export default vendorRouter
