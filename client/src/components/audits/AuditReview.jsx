import { AlertTriangle, Clock3, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from '../common/StatusBadge.jsx'
import { formatDate, formatDateTime } from '../../utils/formatting.js'
import { formatScaledCurrency } from '../../utils/money.js'
import AuditComparison from './AuditComparison.jsx'

export default function AuditReview({
  invoice,
  vendorName,
  report,
  reportLoading,
  onReaudit,
  reauditing,
  onResolve,
  resolving,
  resolutionNote,
  setResolutionNote,
}) {
  if (!invoice) {
    return (
      <div className="audit-review-empty">
        <span><FileText size={22} /></span>
        <h2>Select an invoice</h2>
        <p>Choose an invoice from the review list to inspect its audit report.</p>
      </div>
    )
  }

  const audit = report?.audit ?? invoice.audit
  const status = report?.auditStatus || invoice.auditStatus
  const resolution = report?.resolution || (
    invoice.resolutionNote
      ? { note: invoice.resolutionNote, resolvedAt: invoice.resolvedAt }
      : null
  )

  return (
    <div className="audit-review">
      <div className="audit-review__header">
        <div>
          <p className="eyebrow">INVOICE AUDIT</p>
          <h2>{invoice.invoiceNumber}</h2>
          <p>{vendorName} · {formatDate(invoice.invoiceDate)}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <div className="audit-review__summary">
        <div><span>Classification</span><strong>{audit?.classification || 'Not audited'}</strong></div>
        <div><span>Signed total difference</span><strong className={String(audit?.signedGrandTotalDifference || '0.00').startsWith('-') ? 'amount-negative' : audit?.signedGrandTotalDifference === '0.00' ? '' : 'amount-positive'}>{formatScaledCurrency(audit?.signedGrandTotalDifference || '0.00')}</strong></div>
        <div><span>Absolute difference</span><strong>{formatScaledCurrency(audit?.absoluteGrandTotalDifference || '0.00')}</strong></div>
      </div>

      <section className="audit-review__section">
        <div className="audit-section-heading">
          <div><h3>Declared vs calculated</h3><p>Values are compared using the backend audit result.</p></div>
        </div>
        {reportLoading ? (
          <div className="audit-inline-loading"><Clock3 size={15} /> Loading stored report…</div>
        ) : (
          <AuditComparison audit={audit} invoice={invoice} />
        )}
      </section>

      <section className="audit-review__section">
        <div className="audit-section-heading">
          <div><h3>Discrepancy findings</h3><p>{audit?.discrepancies?.length || 0} amount findings</p></div>
        </div>
        {audit?.discrepancies?.length ? (
          <ul className="audit-findings-list">
            {audit.discrepancies.map((finding) => (
              <li key={`${finding.code}-${finding.field}`}>
                <div className="audit-finding__title">
                  <strong>{finding.code.replaceAll('_', ' ')}</strong>
                  <span>{formatScaledCurrency(finding.absoluteDifference)}</span>
                </div>
                <p>{finding.explanation}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="audit-clean-note">No amount discrepancies were reported in the stored audit.</p>
        )}
      </section>

      {!!audit?.duplicateLineWarnings?.length && (
        <section className="audit-review__section audit-warning-section">
          <div className="audit-section-heading">
            <div><h3><AlertTriangle size={15} /> Potential duplicate lines</h3><p>Warnings require human review and are not confirmed fraud.</p></div>
          </div>
          <ul className="audit-findings-list audit-findings-list--warning">
            {audit.duplicateLineWarnings.map((warning, index) => (
              <li key={`${warning.code}-${warning.lineIndices.join('-')}-${index}`}>
                <strong>{warning.code.replaceAll('_', ' ')}</strong>
                <p>{warning.explanation}</p>
                <span>Line numbers: {warning.lineIndices.map((lineIndex) => lineIndex + 1).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="audit-review__section audit-meta">
        <div><span>Audit timestamp</span><strong>{formatDateTime(audit?.auditedAt)}</strong></div>
        {resolution && (
          <>
            <div><span>Resolution note</span><strong>{resolution.note}</strong></div>
            <div><span>Resolved at</span><strong>{formatDateTime(resolution.resolvedAt)}</strong></div>
          </>
        )}
      </section>

      <div className="audit-review__actions">
        <Link className="button button--secondary" to={`/invoices/${invoice._id}`}>Open invoice</Link>
        <button
          className="button button--secondary"
          disabled={reauditing}
          onClick={onReaudit}
          type="button"
        >{reauditing ? 'Re-auditing…' : 'Re-run audit'}</button>
      </div>

      {status === 'flagged' && (
        <form className="resolution-form" onSubmit={onResolve}>
          <h3>Resolve review</h3>
          <p>Resolution records your review decision; it does not mean the original invoice amounts were correct.</p>
          <label className="form-field">
            <span>Resolution note <b aria-hidden="true">*</b></span>
            <textarea
              maxLength="2000"
              onChange={(event) => setResolutionNote(event.target.value)}
              placeholder="Describe the review outcome and any follow-up."
              required
              rows="3"
              value={resolutionNote}
            />
          </label>
          <button className="button button--primary" disabled={resolving || !resolutionNote.trim()} type="submit">
            {resolving ? 'Saving resolution…' : 'Save resolution'}
          </button>
        </form>
      )}
      <p className="audit-edit-warning">
        Editing or re-auditing an invoice can replace its current findings and clear a previous resolution.
      </p>
    </div>
  )
}
