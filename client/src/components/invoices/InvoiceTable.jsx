import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge.jsx'
import { EmptyState } from '../common/Feedback.jsx'
import { formatCurrency, formatDate, getVendorName } from '../../utils/formatting.js'
import { formatScaledCurrency } from '../../utils/money.js'

export default function InvoiceTable({ invoices, vendors }) {
  if (!invoices.length) {
    return (
      <EmptyState
        description="Adjust the search or filters, or create a new invoice."
        title="No invoices found"
        action={<Link className="button button--primary dashboard-empty-action" to="/invoices/new">Create invoice</Link>}
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="data-table invoice-table">
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Vendor</th>
            <th>Date</th>
            <th>Declared</th>
            <th>Calculated</th>
            <th>Difference</th>
            <th>Status</th>
            <th><span className="sr-only">Open invoice</span></th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => {
            const difference = invoice.audit?.signedGrandTotalDifference || '0.00'
            return (
              <tr key={invoice._id}>
                <td className="table-primary">{invoice.invoiceNumber}</td>
                <td>{getVendorName(invoice.vendor, vendors)}</td>
                <td>{formatDate(invoice.invoiceDate)}</td>
                <td className="table-amount">{formatCurrency(invoice.declaredAmounts?.grandTotal)}</td>
                <td className="table-amount">{formatCurrency(invoice.calculatedAmounts?.expectedGrandTotal)}</td>
                <td className={`table-amount${difference.startsWith('-') ? ' amount-negative' : difference === '0.00' ? '' : ' amount-positive'}`}>
                  {formatScaledCurrency(difference)}
                </td>
                <td><StatusBadge status={invoice.auditStatus} /></td>
                <td>
                  <Link aria-label={`View invoice ${invoice.invoiceNumber}`} className="table-open-link" to={`/invoices/${invoice._id}`}>
                    <ArrowUpRight size={16} />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
