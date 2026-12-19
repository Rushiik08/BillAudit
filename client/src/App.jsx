import { BrowserRouter, Route, Routes } from 'react-router-dom'
import AppShell from './components/layout/AppShell.jsx'
import AuditCenterPage from './pages/AuditCenterPage.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import InvoiceDetailPage from './pages/InvoiceDetailPage.jsx'
import InvoiceFormPage from './pages/InvoiceFormPage.jsx'
import InvoicesPage from './pages/InvoicesPage.jsx'
import VendorDetailPage from './pages/VendorDetailPage.jsx'
import VendorsPage from './pages/VendorsPage.jsx'

function PageIntroduction({ title, description }) {
  return (
    <div className="page-introduction">
      <div>
        <p className="eyebrow">BILLAUDIT WORKSPACE</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </div>
  )
}

function SectionPage({ title, description }) {
  return <PageIntroduction title={title} description={description} />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route element={<DashboardPage />} path="/" />
          <Route element={<VendorsPage />} path="/vendors" />
          <Route element={<VendorsPage initialNew />} path="/vendors/new" />
          <Route element={<VendorDetailPage />} path="/vendors/:id" />
          <Route element={<InvoicesPage />} path="/invoices" />
          <Route element={<InvoiceFormPage />} path="/invoices/new" />
          <Route element={<InvoiceFormPage editing />} path="/invoices/:id/edit" />
          <Route element={<InvoiceDetailPage />} path="/invoices/:id" />
          <Route element={<AuditCenterPage />} path="/audits" />
          <Route
            element={
              <SectionPage
                description="The requested workspace item could not be found."
                title="Not found"
              />
            }
            path="*"
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
