import { useState } from 'react'
import { Button, ErrorState } from '../common/Feedback.jsx'

const emptyVendor = {
  name: '',
  email: '',
  phoneNumber: '',
  gstin: '',
  address: '',
}

export default function VendorForm({
  vendor,
  saving,
  onCancel,
  onSave,
  error,
}) {
  const [values, setValues] = useState(() => (
    vendor ? { ...emptyVendor, ...vendor } : { ...emptyVendor }
  ))
  const [validationError, setValidationError] = useState('')

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  function submit(event) {
    event.preventDefault()
    const name = values.name.trim()
    if (!name) return setValidationError('Vendor name is required.')
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      return setValidationError('Enter a valid email address.')
    }
    if (values.gstin && !/^[0-9A-Za-z]{15}$/.test(values.gstin)) {
      return setValidationError('GSTIN must contain 15 alphanumeric characters.')
    }
    setValidationError('')
    const payload = { name }
    for (const field of ['email', 'phoneNumber', 'gstin', 'address']) {
      const value = values[field].trim()
      if (value) payload[field] = field === 'gstin' ? value.toUpperCase() : value
    }
    onSave(payload)
  }

  return (
    <form className="form-card vendor-form" onSubmit={submit}>
      <div className="form-card__heading">
        <div>
          <h2>{vendor ? 'Edit vendor' : 'Add a vendor'}</h2>
          <p>Enter supplier details used to identify invoice records.</p>
        </div>
      </div>
      {(validationError || error) && (
        <ErrorState message={validationError || error} />
      )}
      <div className="form-grid">
        <label className="form-field">
          <span>Vendor name <b aria-hidden="true">*</b></span>
          <input autoComplete="organization" maxLength="160" name="name" onChange={updateField} required value={values.name} />
        </label>
        <label className="form-field">
          <span>Email</span>
          <input autoComplete="email" maxLength="254" name="email" onChange={updateField} type="email" value={values.email} />
        </label>
        <label className="form-field">
          <span>Phone number</span>
          <input autoComplete="tel" maxLength="40" name="phoneNumber" onChange={updateField} value={values.phoneNumber} />
        </label>
        <label className="form-field">
          <span>GSTIN</span>
          <input autoCapitalize="characters" maxLength="15" name="gstin" onChange={updateField} value={values.gstin} />
        </label>
        <label className="form-field form-field--wide">
          <span>Address</span>
          <textarea autoComplete="street-address" maxLength="500" name="address" onChange={updateField} rows="2" value={values.address} />
        </label>
      </div>
      <div className="form-actions">
        <Button disabled={saving} onClick={onCancel} type="button" variant="secondary">Cancel</Button>
        <Button disabled={saving} type="submit">{saving ? 'Saving…' : vendor ? 'Save changes' : 'Create vendor'}</Button>
      </div>
    </form>
  )
}
