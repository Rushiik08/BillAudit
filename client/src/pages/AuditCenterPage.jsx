import { Search, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getInvoiceAudit, resolveInvoice, runInvoiceAudit } from '../api/audits.js'
import { getInvoices } from '../api/invoices.js'
import { getVendors } from '../api/vendors.js'
import { ErrorState, LoadingState, SuccessMessage } from '../components/common/Feedback.jsx'
import StatusBadge from '../components/common/StatusBadge.jsx'
import AuditReview from '../components/audits/AuditReview.jsx'
import { formatCurrency, formatDate, getVendorName } from '../utils/formatting.js'

const statusFilters = [
  { value: 'flagged', label: 'Flagged' },
  { value: 'verified', label: 'Verified' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'pending', label: 'Pending' },
  { value: '', label: 'All invoices' },
]

export default function AuditCenterPage() {
  const [statusFilter, setStatusFilter] = useState('flagged')
  const [invoices, setInvoices] = useState([])
  const [vendors, setVendors] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const listRequestKey = JSON.stringify([statusFilter, reloadKey])
  const [listState, setListState] = useState(null)
  const currentListState = listState?.requestKey === listRequestKey ? listState : null
  const listLoading = !currentListState
  const error = currentListState?.error || ''
  const [selectedId, setSelectedId] = useState('')
  const selectedIdRef = useRef('')
  const [activeInvoice, setActiveInvoice] = useState(null)
  const [reportState, setReportState] = useState(null)
  const currentReportState = reportState?.selectedId === selectedId ? reportState : null
  const report = currentReportState?.report || null
  const reportLoading = Boolean(selectedId) && !currentReportState
  const reportError = currentReportState?.error || ''
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [resolutionNote, setResolutionNote] = useState('')
  const [reauditing, setReauditing] = useState(false)
  const [resolving, setResolving] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    async function loadList() {
      try {
        const filters = statusFilter ? { auditStatus: statusFilter } : {}
        const [invoiceData, vendorData] = await Promise.all([
          getInvoices(filters, { signal: controller.signal }),
          getVendors({ signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setInvoices(invoiceData)
        setVendors(vendorData)
        const currentSelection = selectedIdRef.current
        if (currentSelection && invoiceData.some((invoice) => invoice._id === currentSelection)) {
          setActiveInvoice(invoiceData.find((invoice) => invoice._id === currentSelection))
        } else if (!currentSelection && invoiceData.length) {
          selectedIdRef.current = invoiceData[0]._id
          setSelectedId(invoiceData[0]._id)
          setActiveInvoice(invoiceData[0])
        }
        setListState({ requestKey: listRequestKey, error: '' })
      } catch (requestError) {
        if (controller.signal.aborted) return
        setListState({ requestKey: listRequestKey, error: requestError.message })
      }
    }
    loadList()
    return () => controller.abort()
  }, [statusFilter, reloadKey, listRequestKey])

  useEffect(() => {
    if (!selectedId) return undefined
    const controller = new AbortController()
    async function loadReport() {
      try {
        const result = await getInvoiceAudit(selectedId, { signal: controller.signal })
        if (!controller.signal.aborted) {
          setReportState({ selectedId, report: result, error: '' })
        }
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setReportState({ selectedId, report: null, error: requestError.message })
        }
      }
    }
    loadReport()
    return () => controller.abort()
  }, [selectedId])

  const visibleInvoices = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return invoices.filter((invoice) => {
      if (!term) return true
      return invoice.invoiceNumber?.toLocaleLowerCase().includes(term) ||
        getVendorName(invoice.vendor, vendors).toLocaleLowerCase().includes(term)
    })
  }, [invoices, search, vendors])

  function chooseStatus(status) {
    selectedIdRef.current = ''
    setSelectedId('')
    setActiveInvoice(null)
    setReportState(null)
    setStatusFilter(status)
  }

  function selectInvoice(invoice) {
    selectedIdRef.current = invoice._id
    setSelectedId(invoice._id)
    setActiveInvoice(invoice)
    if (invoice._id !== selectedId) setReportState(null)
    setActionError('')
    setResolutionNote('')
  }

  async function reAudit() {
    if (!activeInvoice) return
    const hasExistingFinding = Boolean(report?.audit || activeInvoice.audit)
    if (hasExistingFinding && !window.confirm(
      'Re-running this audit will recalculate findings and clear any prior resolution. Continue?',
    )) return
    setReauditing(true)
    setActionError('')
    setSuccess('')
    try {
      const result = await runInvoiceAudit(activeInvoice._id)
      setReportState({ selectedId: activeInvoice._id, report: result, error: '' })
      setActiveInvoice((current) => ({ ...current, auditStatus: result.auditStatus, audit: result.audit, resolutionNote: undefined, resolvedAt: undefined }))
      setSuccess('Audit completed using the current invoice values.')
      setResolutionNote('')
      setReloadKey((key) => key + 1)
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setReauditing(false)
    }
  }

  async function resolve(event) {
    event.preventDefault()
    if (!activeInvoice || !resolutionNote.trim()) return
    setResolving(true)
    setActionError('')
    setSuccess('')
    try {
      const result = await resolveInvoice(activeInvoice._id, resolutionNote.trim())
      setReportState({ selectedId: activeInvoice._id, report: result, error: '' })
      setActiveInvoice((current) => ({
        ...current,
        auditStatus: result.auditStatus,
        resolutionNote: result.resolution?.note,
        resolvedAt: result.resolution?.resolvedAt,
      }))
      setSuccess('Invoice review marked resolved. The original findings remain available.')
      setResolutionNote('')
      setReloadKey((key) => key + 1)
    } catch (requestError) {
      setActionError(requestError.message)
    } finally {
      setResolving(false)
    }
  }

  return (
    <>
      <div className="page-introduction audit-page-introduction">
        <div>
          <p className="eyebrow">BILLING REVIEW WORKSPACE</p>
          <h1>Audit Center</h1>
          <p>Inspect audit findings, compare invoice amounts, and record review outcomes.</p>
        </div>
        <div className="audit-summary-chip">
          <ShieldCheck size={17} /> {invoices.length} {statusFilter || 'total'} {invoices.length === 1 ? 'invoice' : 'invoices'}
        </div>
      </div>

      {success && <SuccessMessage>{success}</SuccessMessage>}
      {(actionError || reportError) && <ErrorState message={actionError || reportError} />}
      {error && <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />}

      <section className="panel audit-workspace">
        <div className="audit-toolbar">
          <div aria-label="Filter invoices by audit status" className="audit-status-tabs" role="tablist">
            {statusFilters.map(({ value, label }) => (
              <button
                aria-selected={statusFilter === value}
                className={`audit-status-tab${statusFilter === value ? ' audit-status-tab--active' : ''}`}
                key={label}
                onClick={() => chooseStatus(value)}
                role="tab"
                type="button"
              >{label}</button>
            ))}
          </div>
          <label className="search-field audit-search">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search invoices by number or vendor</span>
            <input onChange={(event) => setSearch(event.target.value)} placeholder="Search reviews" type="search" value={search} />
          </label>
        </div>

        <div className="audit-workspace__body">
          <aside aria-label="Invoices for review" className="audit-invoice-list">
            <div className="audit-list-heading">
              <h2>{statusFilter ? `${statusFilter[0].toUpperCase()}${statusFilter.slice(1)} invoices` : 'All invoices'}</h2>
              <span>{visibleInvoices.length}</span>
            </div>
            {listLoading ? <LoadingState label="Loading invoices" /> : visibleInvoices.length ? (
              <div className="audit-invoice-list__items">
                {visibleInvoices.map((invoice) => (
                  <button
                    aria-current={selectedId === invoice._id ? 'true' : undefined}
                    className={`audit-invoice-card${selectedId === invoice._id ? ' audit-invoice-card--active' : ''}`}
                    key={invoice._id}
                    onClick={() => selectInvoice(invoice)}
                    type="button"
                  >
                    <span className="audit-invoice-card__top">
                      <strong>{invoice.invoiceNumber}</strong>
                      <StatusBadge status={invoice.auditStatus} />
                    </span>
                    <span className="audit-invoice-card__vendor">{getVendorName(invoice.vendor, vendors)}</span>
                    <span className="audit-invoice-card__bottom">
                      <span>{formatDate(invoice.invoiceDate)}</span>
                      <strong>{formatCurrency(invoice.declaredAmounts?.grandTotal)}</strong>
                    </span>
                  </button>
                ))}
              </div>
            ) : !error ? (
              <div className="audit-list-empty">
                <ShieldCheck size={21} />
                <strong>No invoices in this view</strong>
                <span>Choose another audit status or add an invoice.</span>
              </div>
            ) : null}
          </aside>

          <main className="audit-review-pane">
            <AuditReview
              invoice={activeInvoice}
              onReaudit={reAudit}
              onResolve={resolve}
              reauditing={reauditing}
              report={report}
              reportLoading={reportLoading}
              resolutionNote={resolutionNote}
              resolving={resolving}
              setResolutionNote={setResolutionNote}
              vendorName={getVendorName(activeInvoice?.vendor, vendors)}
            />
          </main>
        </div>
      </section>
      <p className="audit-history-note">
        Historical exposure reflects the audit snapshot currently stored on each invoice. It is not an immutable event history.
      </p>
    </>
  )
}
