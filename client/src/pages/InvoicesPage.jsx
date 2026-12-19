import { FileText, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getInvoices } from '../api/invoices.js'
import { getVendors } from '../api/vendors.js'
import { ErrorState, LoadingState } from '../components/common/Feedback.jsx'
import InvoiceTable from '../components/invoices/InvoiceTable.jsx'

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([])
  const [vendors, setVendors] = useState([])
  const [search, setSearch] = useState('')
  const [vendorId, setVendorId] = useState('')
  const [auditStatus, setAuditStatus] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify([vendorId, auditStatus, reloadKey])
  const [loadState, setLoadState] = useState(null)
  const currentLoadState = loadState?.requestKey === requestKey ? loadState : null
  const loading = !currentLoadState
  const error = currentLoadState?.error || ''

  useEffect(() => {
    const controller = new AbortController()
    async function loadInvoices() {
      try {
        const [invoiceData, vendorData] = await Promise.all([
          getInvoices({ vendorId, auditStatus }, { signal: controller.signal }),
          getVendors({ signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setInvoices(invoiceData)
        setVendors(vendorData)
        setLoadState({ requestKey, error: '' })
      } catch (requestError) {
        if (controller.signal.aborted) return
        setLoadState({ requestKey, error: requestError.message })
      }
    }
    loadInvoices()
    return () => controller.abort()
  }, [auditStatus, vendorId, reloadKey, requestKey])

  const filteredInvoices = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return invoices.filter((invoice) => {
      const vendorName = vendors.find((vendor) => vendor._id === invoice.vendor)?.name || ''
      return !term ||
        invoice.invoiceNumber?.toLocaleLowerCase().includes(term) ||
        vendorName.toLocaleLowerCase().includes(term)
    })
  }, [invoices, search, vendors])

  return (
    <>
      <div className="page-introduction">
        <div>
          <p className="eyebrow">BILLING RECORDS</p>
          <h1>Invoices</h1>
          <p>Compare submitted invoice totals with calculated amounts.</p>
        </div>
        <Link className="button button--primary" to="/invoices/new"><Plus size={16} /> New invoice</Link>
      </div>
      <section className="panel directory-panel">
        <div className="directory-toolbar invoice-toolbar">
          <div className="directory-toolbar__title">
            <span className="directory-toolbar__icon"><FileText size={18} /></span>
            <div>
              <h2>All invoices</h2>
              <p>{invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}</p>
            </div>
          </div>
          <div className="invoice-filters">
            <label className="search-field">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search invoice number or vendor</span>
              <input onChange={(event) => setSearch(event.target.value)} placeholder="Search invoice or vendor" type="search" value={search} />
            </label>
            <label className="filter-field">
              <span className="sr-only">Filter by vendor</span>
              <select onChange={(event) => setVendorId(event.target.value)} value={vendorId}>
                <option value="">All vendors</option>
                {vendors.map((vendor) => <option key={vendor._id} value={vendor._id}>{vendor.name}</option>)}
              </select>
            </label>
            <label className="filter-field">
              <span className="sr-only">Filter by audit status</span>
              <select onChange={(event) => setAuditStatus(event.target.value)} value={auditStatus}>
                <option value="">All statuses</option>
                {['pending', 'verified', 'flagged', 'resolved'].map((status) => (
                  <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {error && <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />}
        {loading ? <LoadingState label="Loading invoices" /> : !error ? (
          <InvoiceTable invoices={filteredInvoices} vendors={vendors} />
        ) : null}
      </section>
    </>
  )
}
