import {
  createVendor,
  deleteVendor,
  getVendor,
  listVendors,
  updateVendor,
} from '../services/vendorService.js'
import { serializeDocument } from '../utils/serializeDocument.js'
import { ApiError } from '../utils/apiError.js'
import { validateVendorInput } from '../validators/vendorValidator.js'

function validateId(id) {
  if (!/^[a-f\d]{24}$/i.test(id)) throw new ApiError(400, 'Vendor ID is invalid.')
}

export async function postVendor(request, response) {
  const vendor = await createVendor(validateVendorInput(request.body))
  response.status(201).json({ success: true, data: serializeDocument(vendor) })
}

export async function getVendors(_request, response) {
  const vendors = await listVendors()
  response.json({ success: true, data: vendors.map(serializeDocument) })
}

export async function getVendorById(request, response) {
  validateId(request.params.id)
  const vendor = await getVendor(request.params.id)
  response.json({ success: true, data: serializeDocument(vendor) })
}

export async function patchVendor(request, response) {
  validateId(request.params.id)
  const input = validateVendorInput(request.body, { partial: true })
  if (Object.keys(input).length === 0) throw new ApiError(400, 'Provide at least one vendor field.')
  const vendor = await updateVendor(request.params.id, input)
  response.json({ success: true, data: serializeDocument(vendor) })
}

export async function removeVendor(request, response) {
  validateId(request.params.id)
  await deleteVendor(request.params.id)
  response.json({ success: true, data: { id: request.params.id, deleted: true } })
}
