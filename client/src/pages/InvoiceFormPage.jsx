import { ArrowLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createInvoice, getInvoice, updateInvoice } from '../api/invoices.js'
import { getVendors } from '../api/vendors.js'
import { ErrorState, LoadingState } from '../components/common/Feedback.jsx'
import InvoiceForm from '../components/invoices/InvoiceForm.jsx'

export default function InvoiceFormPage({ editing = false }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify([editing, id || '', reloadKey])
  const [formState, setFormState] = useState(null)
  const currentFormState = formState?.requestKey === requestKey ? formState : null
  const vendors = currentFormState?.vendors || []
  const invoice = currentFormState?.invoice || null
  const loading = !currentFormState
  const [saving, setSaving] = useState(false)
  const loadError = currentFormState?.error || ''
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadFormData() {
      try {
        const [vendorList, existingInvoice] = await Promise.all([
          getVendors({ signal: controller.signal }),
          editing ? getInvoice(id, { signal: controller.signal }) : Promise.resolve(null),
        ])
        if (!controller.signal.aborted) {
          setFormState({
            requestKey,
            vendors: vendorList,
            invoice: existingInvoice,
          })
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setFormState({ requestKey, error: error.message })
        }
      }
    }
    loadFormData()
    return () => controller.abort()
  }, [editing, id, reloadKey, requestKey])

  async function save(payload) {
    setSaving(true)
    setSaveError('')
    try {
      const result = editing ? await updateInvoice(id, payload) : await createInvoice(payload)
      navigate(`/invoices/${result._id}`, { replace: true, state: { saved: true } })
    } catch (error) {
      setSaveError(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState label={editing ? 'Loading invoice' : 'Preparing invoice form'} />
  if (loadError) {
    return <ErrorState message={loadError} onRetry={() => setReloadKey((key) => key + 1)} />
  }

  return (
    <>
      <Link className="back-link" to={editing ? `/invoices/${id}` : '/invoices'}>
        <ArrowLeft size={16} /> {editing ? 'Invoice details' : 'All invoices'}
      </Link>
      <div className="page-introduction">
        <div>
          <p className="eyebrow">{editing ? 'UPDATE BILLING RECORD' : 'NEW BILLING RECORD'}</p>
          <h1>{editing ? 'Edit invoice' : 'Create invoice'}</h1>
          <p>{editing ? 'Update the invoice data and run a fresh audit.' : 'Enter declared amounts separately from the calculated preview.'}</p>
        </div>
      </div>
      {vendors.length === 0 ? (
        <section className="panel">
          <ErrorState message="Create a vendor before adding an invoice." />
          <Link className="button button--primary vendor-required-link" to="/vendors/new">Add vendor</Link>
        </section>
      ) : (
        <InvoiceForm
          error={saveError}
          invoice={invoice}
          onCancel={() => navigate(editing ? `/invoices/${id}` : '/invoices')}
          onSave={save}
          saving={saving}
          vendors={vendors}
        />
      )}
    </>
  )
}
