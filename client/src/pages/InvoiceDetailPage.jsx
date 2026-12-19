import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import { deleteInvoice, getInvoice } from '../api/invoices.js'
import { getVendors } from '../api/vendors.js'
import { ErrorState, LoadingState, SuccessMessage, Button } from '../components/common/Feedback.jsx'
import StatusBadge from '../components/common/StatusBadge.jsx'
import { formatCurrency, formatDate, formatDateTime, getVendorName } from '../utils/formatting.js'
import { formatScaledCurrency } from '../utils/money.js'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [invoice, setInvoice] = useState(null)
  const [vendorName, setVendorName] = useState('Unknown vendor')
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify([id, reloadKey])
  const [loadState, setLoadState] = useState(null)
  const currentLoadState = loadState?.requestKey === requestKey ? loadState : null
  const loading = !currentLoadState
  const error = currentLoadState?.error || ''

  useEffect(() => {
    const controller = new AbortController()
    async function loadInvoice() {
      try {
        const [result, vendors] = await Promise.all([
          getInvoice(id, { signal: controller.signal }),
          getVendors({ signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setInvoice(result)
        setVendorName(getVendorName(result.vendor, vendors))
        setLoadState({ requestKey, error: '' })
      } catch (requestError) {
        if (controller.signal.aborted) return
        setLoadState({ requestKey, error: requestError.message })
      }
    }
    loadInvoice()
    return () => controller.abort()
  }, [id, reloadKey, requestKey])

  async function remove() {
    if (!window.confirm(`Delete invoice ${invoice.invoiceNumber}? This cannot be undone.`)) return
    try {
      await deleteInvoice(id)
      navigate('/invoices', { replace: true })
    } catch (requestError) {
      setLoadState({ requestKey, error: requestError.message })
    }
  }

  if (loading) return <LoadingState label="Loading invoice details" />
  if (error && !invoice) return <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
  if (!invoice) return null

  const audit = invoice.audit
  const difference = audit?.signedGrandTotalDifference || '0.00'
  return (
    <>
      <Link className="back-link" to="/invoices"><ArrowLeft size={16} /> All invoices</Link>
      {location.state?.saved && <SuccessMessage>Invoice saved. The backend audit result is shown below.</SuccessMessage>}
      {error && <ErrorState message={error} />}
      <div className="page-introduction invoice-detail-heading">
        <div>
          <p className="eyebrow">INVOICE REVIEW</p>
          <h1>{invoice.invoiceNumber}</h1>
          <p>{vendorName} · Invoice date {formatDate(invoice.invoiceDate)}</p>
        </div>
        <div className="dashboard-actions">
          <StatusBadge status={invoice.auditStatus} />
          <Link className="button button--secondary" to={`/invoices/${id}/edit`}><Pencil size={15} /> Edit invoice</Link>
          <Button onClick={remove} variant="danger"><Trash2 size={15} /> Delete</Button>
        </div>
      </div>

      <section className="invoice-summary-grid">
        <article className="panel invoice-summary-card"><span>Declared total</span><strong>{formatCurrency(invoice.declaredAmounts?.grandTotal)}</strong></article>
        <article className="panel invoice-summary-card"><span>Calculated total</span><strong>{formatCurrency(invoice.calculatedAmounts?.expectedGrandTotal)}</strong></article>
        <article className={`panel invoice-summary-card${difference === '0.00' ? '' : difference.startsWith('-') ? ' invoice-summary-card--under' : ' invoice-summary-card--over'}`}>
          <span>Signed difference</span><strong>{formatScaledCurrency(difference)}</strong>
        </article>
        <article className="panel invoice-summary-card"><span>Classification</span><strong className="classification">{audit?.classification || 'Not audited'}</strong></article>
      </section>

      <div className="invoice-detail-columns">
        <section className="panel invoice-lines-panel">
          <div className="panel__heading">
            <div><h2>Invoice line items</h2><p>{invoice.lineItems?.length || 0} items</p></div>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>Description</th><th>Qty</th><th>Unit price</th><th>Discount</th><th>Tax</th><th>Calculated</th></tr></thead>
              <tbody>
                {invoice.lineItems?.map((line) => (
                  <tr key={line._id}>
                    <td className="table-primary">{line.description}</td>
                    <td>{line.quantity}</td>
                    <td>{formatCurrency(line.unitPrice)}</td>
                    <td>{line.discountPercentage}%</td>
                    <td>{line.taxPercentage}%</td>
                    <td className="table-amount">{formatCurrency(line.calculated?.finalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel invoice-audit-panel">
          <div className="panel__heading"><div><h2>Backend audit result</h2><p>Current finding stored with this invoice</p></div></div>
          {audit ? (
            <div className="invoice-audit-content">
              <div className="audit-result-row"><span>Classification</span><strong>{audit.classification}</strong></div>
              <div className="audit-result-row"><span>Absolute difference</span><strong>{formatCurrency(audit.absoluteGrandTotalDifference)}</strong></div>
              <div className="audit-result-row"><span>Audited</span><strong>{formatDateTime(audit.auditedAt)}</strong></div>
              {audit.discrepancies?.length ? (
                <ul className="invoice-discrepancy-list">
                  {audit.discrepancies.map((finding) => <li key={`${finding.code}-${finding.field}`}><strong>{finding.code.replaceAll('_', ' ')}</strong><span>{finding.explanation}</span></li>)}
                </ul>
              ) : <p className="invoice-no-findings">No amount discrepancies were reported.</p>}
              {!!audit.duplicateLineWarnings?.length && (
                <div className="duplicate-warning-note">
                  {audit.duplicateLineWarnings.map((warning) => <p key={warning.code}>{warning.explanation}</p>)}
                  <span>Potential duplicate warning for human review, not a confirmed fraud finding.</span>
                </div>
              )}
            </div>
          ) : <div className="invoice-audit-content"><p>No audit report is available.</p></div>}
        </section>
      </div>
    </>
  )
}
