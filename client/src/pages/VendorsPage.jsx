import { Building2, Plus, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  createVendor,
  deleteVendor,
  getVendors,
  updateVendor,
} from '../api/vendors.js'
import { Button, ErrorState, LoadingState, SuccessMessage } from '../components/common/Feedback.jsx'
import VendorForm from '../components/vendors/VendorForm.jsx'
import VendorTable from '../components/vendors/VendorTable.jsx'

export default function VendorsPage({ initialNew = false }) {
  const [vendors, setVendors] = useState([])
  const [reloadKey, setReloadKey] = useState(0)
  const [loadState, setLoadState] = useState(null)
  const currentLoadState = loadState?.requestKey === reloadKey ? loadState : null
  const loading = !currentLoadState
  const [saving, setSaving] = useState(false)
  const loadError = currentLoadState?.error || ''
  const [actionError, setActionError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [search, setSearch] = useState('')
  const [formOpen, setFormOpen] = useState(initialNew)
  const [editing, setEditing] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    async function loadVendors() {
      try {
        const result = await getVendors({ signal: controller.signal })
        if (controller.signal.aborted) return
        setVendors(result)
        setLoadState({ requestKey: reloadKey, error: '' })
      } catch (error) {
        if (controller.signal.aborted) return
        setLoadState({ requestKey: reloadKey, error: error.message })
      }
    }
    loadVendors()
    return () => controller.abort()
  }, [reloadKey])

  const filteredVendors = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    if (!term) return vendors
    return vendors.filter((vendor) =>
      [vendor.name, vendor.email, vendor.phoneNumber, vendor.gstin]
        .some((value) => value?.toLocaleLowerCase().includes(term)),
    )
  }, [search, vendors])

  function openCreateForm() {
    setEditing(null)
    setActionError('')
    setFormError('')
    setSuccess('')
    setFormOpen(true)
  }

  function openEditForm(vendor) {
    setEditing(vendor)
    setActionError('')
    setFormError('')
    setSuccess('')
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function saveVendor(payload) {
    setSaving(true)
    setFormError('')
    try {
      if (editing) await updateVendor(editing._id, payload)
      else await createVendor(payload)
      setSuccess(editing ? 'Vendor details updated.' : 'Vendor created successfully.')
      setFormOpen(false)
      setEditing(null)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setFormError(error.message)
    } finally {
      setSaving(false)
    }
  }

  async function removeVendor(vendor) {
    if (!window.confirm(`Delete ${vendor.name}? This cannot be undone.`)) return
    setActionError('')
    setSuccess('')
    try {
      await deleteVendor(vendor._id)
      setSuccess('Vendor deleted.')
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(error.message)
    }
  }

  return (
    <>
      <div className="page-introduction">
        <div>
          <p className="eyebrow">SUPPLIER DIRECTORY</p>
          <h1>Vendors</h1>
          <p>Manage supplier details used to organize and verify invoices.</p>
        </div>
        {!formOpen && (
          <Button onClick={openCreateForm}>
            <Plus size={16} aria-hidden="true" /> Add vendor
          </Button>
        )}
      </div>
      {success && <SuccessMessage>{success}</SuccessMessage>}
      {formOpen && (
        <VendorForm
          error={formError}
          onCancel={() => { setFormOpen(false); setFormError('') }}
          onSave={saveVendor}
          saving={saving}
          vendor={editing}
        />
      )}
      {actionError && <ErrorState message={actionError} />}
      <section className="panel directory-panel">
        <div className="directory-toolbar">
          <div className="directory-toolbar__title">
            <span className="directory-toolbar__icon"><Building2 size={18} /></span>
            <div>
              <h2>All vendors</h2>
              <p>{vendors.length} {vendors.length === 1 ? 'supplier' : 'suppliers'}</p>
            </div>
          </div>
          <label className="search-field">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Search vendors</span>
            <input
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search vendors"
              type="search"
              value={search}
            />
          </label>
        </div>
        {loadError && <ErrorState message={loadError} onRetry={() => setReloadKey((key) => key + 1)} />}
        {loading ? (
          <LoadingState label="Loading vendors" />
        ) : !loadError ? (
          <VendorTable onDelete={removeVendor} onEdit={openEditForm} vendors={filteredVendors} />
        ) : null}
      </section>
    </>
  )
}
