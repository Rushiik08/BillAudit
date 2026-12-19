import mongoose from 'mongoose'

const vendorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    phoneNumber: { type: String, trim: true, maxlength: 40 },
    gstin: { type: String, trim: true, uppercase: true, maxlength: 15 },
    address: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true, versionKey: false },
)

const Vendor = mongoose.model('Vendor', vendorSchema)

export default Vendor
