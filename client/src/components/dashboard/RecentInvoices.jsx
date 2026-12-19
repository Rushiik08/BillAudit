import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge.jsx'
import { EmptyState } from '../common/Feedback.jsx'
import { formatCurrency, formatDate, getVendorName } from '../../utils/formatting.js'

export default function RecentInvoices({ invoices, vendors }) {
  if (!invoices.length) {
    return (
      <EmptyState
        description="New invoices will show here after they are entered."
        title="No invoices yet"
        action={
          <Link className="button button--primary dashboard-empty-action" to="/invoices/new">
            Create first invoice
          </Link>
        }
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Vendor</th>
            <th>Date</th>
            <th>Declared total</th>
            <th>Audit status</th>
            <th><span className="sr-only">Open invoice</span></th>
          </tr>
        </thead>
        <tbody>
          {invoices.slice(0, 6).map((invoice) => (
            <tr key={invoice._id}>
              <td className="table-primary">{invoice.invoiceNumber}</td>
              <td>{getVendorName(invoice.vendor, vendors)}</td>
              <td>{formatDate(invoice.invoiceDate)}</td>
              <td className="table-amount">
                {formatCurrency(invoice.declaredAmounts?.grandTotal)}
              </td>
              <td><StatusBadge status={invoice.auditStatus} /></td>
              <td>
                <Link
                  aria-label={`View invoice ${invoice.invoiceNumber}`}
                  className="table-open-link"
                  to={`/invoices/${invoice._id}`}
                >
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
