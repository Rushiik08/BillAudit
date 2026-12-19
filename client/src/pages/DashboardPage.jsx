import {
  ArrowDownToLine,
  ArrowUpFromLine,
  BadgeCheck,
  Building2,
  CircleAlert,
  CircleCheck,
  FileCheck2,
  FileText,
  Plus,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAuditSummary } from '../api/audits.js'
import { getInvoices } from '../api/invoices.js'
import { getVendors } from '../api/vendors.js'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '../components/common/Feedback.jsx'
import MetricCard from '../components/dashboard/MetricCard.jsx'
import RecentInvoices from '../components/dashboard/RecentInvoices.jsx'
import StatusDistribution from '../components/dashboard/StatusDistribution.jsx'
import { formatCurrency } from '../utils/formatting.js'

function DiscrepancyBreakdown({ summary }) {
  const counts = summary?.discrepancyCountsByType || {}
  const rows = [
    ['Grand total mismatch', counts.GRAND_TOTAL_MISMATCH || 0, 'blue'],
    ['Subtotal mismatch', counts.SUBTOTAL_MISMATCH || 0, 'violet'],
    ['Tax mismatch', counts.TAX_MISMATCH || 0, 'amber'],
    ['Discount mismatch', counts.DISCOUNT_MISMATCH || 0, 'slate'],
  ]
  const largest = Math.max(1, ...rows.map((row) => row[1]))
  return (
    <div className="discrepancy-chart">
      {rows.map(([label, count, tone]) => (
        <div className="discrepancy-chart__row" key={label}>
          <div className="discrepancy-chart__heading">
            <span>{label}</span>
            <strong>{count}</strong>
          </div>
          <div className="discrepancy-chart__track">
            <span
              className={`discrepancy-chart__bar discrepancy-chart__bar--${tone}`}
              style={{ width: `${(count / largest) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [loadState, setLoadState] = useState(null)
  const currentLoadState = loadState?.requestKey === reloadKey ? loadState : null
  const loading = !currentLoadState
  const error = currentLoadState?.error || ''

  useEffect(() => {
    const controller = new AbortController()
    async function loadDashboard() {
      try {
        const [summary, invoices, vendors] = await Promise.all([
          getAuditSummary({ signal: controller.signal }),
          getInvoices({}, { signal: controller.signal }),
          getVendors({ signal: controller.signal }),
        ])
        if (controller.signal.aborted) return
        setData({ summary, invoices, vendors })
        setLoadState({ requestKey: reloadKey, error: '' })
      } catch (requestError) {
        if (controller.signal.aborted) return
        setLoadState({ requestKey: reloadKey, error: requestError.message })
      }
    }
    loadDashboard()
    return () => controller.abort()
  }, [reloadKey])

  if (loading && !data) return <LoadingState label="Loading your dashboard" />
  if (error && !data) {
    return <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
  }
  if (!data) return null

  const { summary, invoices, vendors } = data
  const total = summary.totalInvoices || 0
  return (
    <>
      <div className="page-introduction dashboard-introduction">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Billing overview</h1>
          <p>Monitor invoice accuracy, audit findings, and financial exposure.</p>
        </div>
        <div className="dashboard-actions">
          <Link className="button button--secondary" to="/vendors/new">
            <Building2 size={16} aria-hidden="true" /> Add vendor
          </Link>
          <Link className="button button--primary" to="/invoices/new">
            <Plus size={16} aria-hidden="true" /> New invoice
          </Link>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />}
      {loading && <LoadingState label="Refreshing dashboard" />}

      <section aria-label="Invoice activity" className="metric-grid metric-grid--counts">
        <MetricCard detail="Across your workspace" icon={Building2} label="Total vendors" value={summary.totalVendors} />
        <MetricCard detail="Invoices reviewed" icon={FileText} label="Total invoices" value={total} />
        <MetricCard detail="Passed all current checks" icon={CircleCheck} label="Verified" tone="green" value={summary.verifiedInvoiceCount || 0} />
        <MetricCard detail="Needs human review" icon={CircleAlert} label="Flagged" tone="red" value={summary.flaggedInvoiceCount || 0} />
        <MetricCard detail="Reviewed by your team" icon={BadgeCheck} label="Resolved" tone="blue" value={summary.resolvedInvoiceCount || 0} />
        <MetricCard detail="Awaiting an audit" icon={FileCheck2} label="Pending" tone="neutral" value={summary.pendingInvoiceCount || 0} />
      </section>

      <section aria-label="Financial exposure" className="metric-grid metric-grid--financial">
        <MetricCard detail="As submitted by suppliers" icon={ArrowUpFromLine} label="Declared invoice total" value={formatCurrency(summary.totalDeclaredInvoiceAmount)} />
        <MetricCard detail="From line-item calculations" icon={ArrowDownToLine} label="Calculated invoice total" value={formatCurrency(summary.totalCalculatedInvoiceAmount)} />
        <MetricCard detail="Historical findings currently stored" icon={CircleAlert} label="Potential overbilling" tone="red" value={formatCurrency(summary.historicalExposure?.potentialOverbilling)} />
        <MetricCard detail="Historical findings currently stored" icon={ArrowDownToLine} label="Potential underbilling" tone="amber" value={formatCurrency(summary.historicalExposure?.potentialUnderbilling)} />
        <MetricCard detail="Flagged invoices only" icon={CircleAlert} label="Outstanding overbilling" tone="red" value={formatCurrency(summary.outstandingFlaggedOverbilling)} />
      </section>

      <p className="dashboard-disclaimer">
        Exposure reflects audit findings on invoices currently stored; it is not an immutable audit history.
      </p>

      <div className="dashboard-panels">
        <section className="panel dashboard-panel">
          <div className="panel__heading">
            <div>
              <h2>Invoice status</h2>
              <p>Distribution of all {total} invoices</p>
            </div>
            <Link className="panel__link" to="/invoices">View invoices</Link>
          </div>
          {total === 0 ? (
            <EmptyState description="Your invoice status distribution will appear here." title="No status data yet" />
          ) : (
            <StatusDistribution summary={summary} />
          )}
        </section>

        <section className="panel dashboard-panel">
          <div className="panel__heading">
            <div>
              <h2>Discrepancy types</h2>
              <p>Findings on currently stored invoices</p>
            </div>
            <Link className="panel__link" to="/audits">Open audit center</Link>
          </div>
          <DiscrepancyBreakdown summary={summary} />
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel__heading">
          <div>
            <h2>Recent invoices</h2>
            <p>Latest invoices currently available in your workspace</p>
          </div>
          <Link className="panel__link" to="/invoices">View all invoices</Link>
        </div>
        <RecentInvoices invoices={invoices} vendors={vendors} />
      </section>
    </>
  )
}
