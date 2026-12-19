import mongoose from 'mongoose'

const calculatedLineSchema = new mongoose.Schema(
  {
    grossAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
    discountAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
    taxableAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
    taxAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
    finalAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
  },
  { _id: false },
)

const invoiceLineSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true, maxlength: 300 },
    quantity: { type: mongoose.Schema.Types.Decimal128, required: true },
    unitPrice: { type: mongoose.Schema.Types.Decimal128, required: true },
    discountPercentage: { type: mongoose.Schema.Types.Decimal128, required: true, default: '0' },
    taxPercentage: { type: mongoose.Schema.Types.Decimal128, required: true, default: '0' },
    calculated: { type: calculatedLineSchema, required: true },
  },
  { _id: true },
)

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, trim: true, maxlength: 100 },
    invoiceNumberNormalized: { type: String, required: true, select: false },
    vendor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vendor',
      required: true,
      index: true,
    },
    invoiceDate: { type: Date, required: true },
    dueDate: { type: Date },
    lineItems: { type: [invoiceLineSchema], required: true },
    declaredAmounts: {
      subtotal: { type: mongoose.Schema.Types.Decimal128, required: true },
      taxAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
      discountAmount: { type: mongoose.Schema.Types.Decimal128, required: true },
      grandTotal: { type: mongoose.Schema.Types.Decimal128, required: true },
    },
    calculatedAmounts: {
      subtotal: { type: mongoose.Schema.Types.Decimal128, required: true },
      totalDiscount: { type: mongoose.Schema.Types.Decimal128, required: true },
      totalTax: { type: mongoose.Schema.Types.Decimal128, required: true },
      expectedGrandTotal: { type: mongoose.Schema.Types.Decimal128, required: true },
    },
    auditStatus: {
      type: String,
      enum: ['pending'],
      default: 'pending',
      required: true,
    },
    notes: { type: String, trim: true, maxlength: 2000 },
  },
  { timestamps: true, versionKey: false },
)

invoiceSchema.index(
  { vendor: 1, invoiceNumberNormalized: 1 },
  { unique: true, name: 'unique_vendor_invoice_number' },
)

const Invoice = mongoose.model('Invoice', invoiceSchema)

export default Invoice
