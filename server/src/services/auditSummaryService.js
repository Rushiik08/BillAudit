import Invoice from '../models/Invoice.js'
import Vendor from '../models/Vendor.js'
import { decimalToScaledInteger, moneyToDecimal } from '../utils/money.js'

const STATUSES = ['pending', 'verified', 'flagged', 'resolved']
const DISCREPANCY_CODES = [
  'SUBTOTAL_MISMATCH',
  'DISCOUNT_MISMATCH',
  'TAX_MISMATCH',
  'GRAND_TOTAL_MISMATCH',
]

function cents(value) {
  return value == null ? 0n : decimalToScaledInteger(value.toString(), 2, 'Amount')
}

export async function getAuditSummary() {
  const [totalVendors, invoices] = await Promise.all([
    Vendor.countDocuments(),
    Invoice.find()
      .select('auditStatus audit declaredAmounts calculatedAmounts')
      .lean(),
  ])
  const countsByStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]))
  const discrepancyCountsByType = Object.fromEntries(DISCREPANCY_CODES.map((code) => [code, 0]))

  let declaredTotal = 0n
  let calculatedTotal = 0n
  let historicalOverbilling = 0n
  let historicalUnderbilling = 0n
  let outstandingFlaggedOverbilling = 0n

  for (const invoice of invoices) {
    countsByStatus[invoice.auditStatus] = (countsByStatus[invoice.auditStatus] || 0) + 1
    declaredTotal += cents(invoice.declaredAmounts?.grandTotal)
    calculatedTotal += cents(invoice.calculatedAmounts?.expectedGrandTotal)

    if (!invoice.audit) continue
    const difference = cents(invoice.audit.signedGrandTotalDifference)
    if (difference > 0n) historicalOverbilling += difference
    if (difference < 0n) historicalUnderbilling += -difference
    if (invoice.auditStatus === 'flagged' && difference > 0n) {
      outstandingFlaggedOverbilling += difference
    }

    for (const discrepancy of invoice.audit.discrepancies || []) {
      if (Object.hasOwn(discrepancyCountsByType, discrepancy.code)) {
        discrepancyCountsByType[discrepancy.code] += 1
      }
    }
  }

  return {
    totalInvoices: invoices.length,
    totalVendors,
    invoiceCountsByAuditStatus: countsByStatus,
    pendingInvoiceCount: countsByStatus.pending,
    verifiedInvoiceCount: countsByStatus.verified,
    flaggedInvoiceCount: countsByStatus.flagged,
    resolvedInvoiceCount: countsByStatus.resolved,
    totalDeclaredInvoiceAmount: moneyToDecimal(declaredTotal),
    totalCalculatedInvoiceAmount: moneyToDecimal(calculatedTotal),
    historicalExposure: {
      potentialOverbilling: moneyToDecimal(historicalOverbilling),
      potentialUnderbilling: moneyToDecimal(historicalUnderbilling),
    },
    outstandingFlaggedOverbilling: moneyToDecimal(outstandingFlaggedOverbilling),
    discrepancyCountsByType,
  }
}
