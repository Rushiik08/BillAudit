import Invoice from '../models/Invoice.js'
import Vendor from '../models/Vendor.js'
import { ApiError } from '../utils/apiError.js'

export async function createVendor(input) {
  return Vendor.create(input)
}

export async function listVendors() {
  return Vendor.find().sort({ name: 1, _id: 1 })
}

export async function getVendor(id) {
  const vendor = await Vendor.findById(id)
  if (!vendor) throw new ApiError(404, 'Vendor not found.')
  return vendor
}

export async function updateVendor(id, input) {
  const vendor = await Vendor.findByIdAndUpdate(id, input, {
    returnDocument: 'after',
    runValidators: true,
  })
  if (!vendor) throw new ApiError(404, 'Vendor not found.')
  return vendor
}

export async function deleteVendor(id) {
  const vendor = await Vendor.findById(id)
  if (!vendor) throw new ApiError(404, 'Vendor not found.')

  if (await Invoice.exists({ vendor: vendor._id })) {
    throw new ApiError(409, 'Vendor cannot be deleted while invoices reference it.')
  }

  await vendor.deleteOne()
}
