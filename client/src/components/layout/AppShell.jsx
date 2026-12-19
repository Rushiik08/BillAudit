import {
  Building2,
  ChevronDown,
  FileText,
  LayoutDashboard,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { getHealth } from '../../api/client.js'

const navigation = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/vendors', label: 'Vendors', icon: Building2 },
  { to: '/invoices', label: 'Invoices', icon: FileText },
  { to: '/audits', label: 'Audit Center', icon: ShieldCheck },
]

const pageTitles = {
  '/': 'Dashboard',
  '/vendors': 'Vendors',
  '/invoices': 'Invoices',
  '/audits': 'Audit Center',
}

function ConnectionStatus() {
  const [connected, setConnected] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    getHealth(controller.signal)
      .then((health) => {
        setConnected(health?.status === 'ok' && health?.database === 'connected')
      })
      .catch(() => setConnected(false))
    return () => controller.abort()
  }, [])

  const label = connected === null ? 'Checking API' : connected ? 'API connected' : 'API unavailable'
  return (
    <div
      className={`connection-status${connected ? ' connection-status--online' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="connection-status__dot" aria-hidden="true" />
      {label}
    </div>
  )
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const pageTitle =
    pageTitles[location.pathname] ||
    (location.pathname === '/vendors/new'
      ? 'New vendor'
      : location.pathname.startsWith('/vendors/')
        ? 'Vendor details'
        : location.pathname === '/invoices/new'
          ? 'New invoice'
          : location.pathname.endsWith('/edit')
            ? 'Edit invoice'
            : location.pathname.startsWith('/invoices/')
              ? 'Invoice details'
              : 'Workspace')

  useEffect(() => {
    if (!mobileOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const closeOnHistoryNavigation = () => setMobileOpen(false)
    window.addEventListener('keydown', closeOnEscape)
    window.addEventListener('popstate', closeOnHistoryNavigation)
    return () => {
      window.removeEventListener('keydown', closeOnEscape)
      window.removeEventListener('popstate', closeOnHistoryNavigation)
    }
  }, [mobileOpen])

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          className="mobile-backdrop"
          onClick={() => setMobileOpen(false)}
          type="button"
        />
      )}
      <aside className={`sidebar${mobileOpen ? ' sidebar--open' : ''}`}>
        <div className="brand">
          <div className="brand__mark" aria-hidden="true">
            <ShieldCheck size={23} strokeWidth={2.2} />
          </div>
          <div>
            <span className="brand__name">BillAudit</span>
            <span className="brand__caption">BILLING CONTROL</span>
          </div>
          <button
            aria-label="Close navigation"
            className="icon-button sidebar__close"
            onClick={() => setMobileOpen(false)}
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <p className="sidebar__section-label">WORKSPACE</p>
        <nav aria-label="Main navigation" className="sidebar__nav">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              className={({ isActive }) =>
                `nav-link${isActive ? ' nav-link--active' : ''}`
              }
              end={end}
              key={to}
              onClick={() => setMobileOpen(false)}
              to={to}
            >
              <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
              <span>{label}</span>
              {to === '/audits' && <span className="nav-link__arrow">›</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="workspace-card">
            <div className="workspace-card__icon" aria-hidden="true">B</div>
            <div className="workspace-card__copy">
              <strong>Business workspace</strong>
              <span>Local environment</span>
            </div>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
          <p>BillAudit · Assessment edition</p>
        </div>
      </aside>

      <main className="main-workspace">
        <header className="topbar">
          <button
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
            className="icon-button mobile-menu-button"
            onClick={() => setMobileOpen((open) => !open)}
            type="button"
          >
            <Menu size={21} />
          </button>
          <div className="topbar__breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <strong>{pageTitle}</strong>
          </div>
          <ConnectionStatus />
        </header>
        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
