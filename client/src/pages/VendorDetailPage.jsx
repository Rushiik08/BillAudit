import { ArrowLeft, Building2, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { deleteVendor, getVendor, updateVendor } from '../api/vendors.js'
import { Button, ErrorState, LoadingState, SuccessMessage } from '../components/common/Feedback.jsx'
import VendorForm from '../components/vendors/VendorForm.jsx'

export default function VendorDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [vendor, setVendor] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const requestKey = JSON.stringify([id, reloadKey])
  const [loadState, setLoadState] = useState(null)
  const currentLoadState = loadState?.requestKey === requestKey ? loadState : null
  const loading = !currentLoadState
  const error = currentLoadState?.error || ''
  const [formError, setFormError] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    async function loadVendor() {
      try {
        const result = await getVendor(id, { signal: controller.signal })
        if (controller.signal.aborted) return
        setVendor(result)
        setLoadState({ requestKey, error: '' })
      } catch (requestError) {
        if (controller.signal.aborted) return
        setLoadState({ requestKey, error: requestError.message })
      }
    }
    loadVendor()
    return () => controller.abort()
  }, [id, reloadKey, requestKey])

  async function save(payload) {
    setSaving(true)
    setFormError('')
    try {
      setVendor(await updateVendor(id, payload))
      setEditing(false)
      setSuccess('Vendor details updated.')
    } catch (requestError) {
      setFormError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${vendor.name}? This cannot be undone.`)) return
    try {
      await deleteVendor(id)
      navigate('/vendors', { replace: true })
    } catch (requestError) {
      setLoadState({ requestKey, error: requestError.message })
    }
  }

  if (loading) return <LoadingState label="Loading vendor" />
  if (error && !vendor) return <ErrorState message={error} onRetry={() => setReloadKey((key) => key + 1)} />
  if (!vendor) return null

  return (
    <>
      <Link className="back-link" to="/vendors"><ArrowLeft size={16} /> All vendors</Link>
      <div className="page-introduction vendor-detail-heading">
        <div>
          <p className="eyebrow">VENDOR DETAILS</p>
          <h1>{vendor.name}</h1>
          <p>Supplier profile and contact information.</p>
        </div>
        <div className="dashboard-actions">
          <Button onClick={() => setEditing((current) => !current)} variant="secondary">
            <Pencil size={15} /> {editing ? 'Cancel edit' : 'Edit vendor'}
          </Button>
          <Button onClick={remove} variant="danger"><Trash2 size={15} /> Delete</Button>
        </div>
      </div>
      {success && <SuccessMessage>{success}</SuccessMessage>}
      {error && vendor && <ErrorState message={error} />}
      {editing ? (
        <VendorForm
          error={formError}
          onCancel={() => { setEditing(false); setFormError('') }}
          onSave={save}
          saving={saving}
          vendor={vendor}
        />
      ) : (
        <section className="panel vendor-details-card">
          <div className="vendor-details-card__title">
            <span className="vendor-avatar vendor-avatar--large"><Building2 size={19} /></span>
            <div>
              <h2>{vendor.name}</h2>
              <p>Supplier record</p>
            </div>
          </div>
          <dl className="details-grid">
            <div><dt>Email</dt><dd>{vendor.email || 'Not provided'}</dd></div>
            <div><dt>Phone number</dt><dd>{vendor.phoneNumber || 'Not provided'}</dd></div>
            <div><dt>GSTIN</dt><dd>{vendor.gstin || 'Not provided'}</dd></div>
            <div className="details-grid__wide"><dt>Address</dt><dd>{vendor.address || 'Not provided'}</dd></div>
          </dl>
        </section>
      )}
    </>
  )
}
