import { Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button, ErrorState } from '../common/Feedback.jsx'
import { calculateInvoiceAmounts, formatScaledCurrency } from '../../utils/money.js'

const blankLine = () => ({
  description: '',
  quantity: '1',
  unitPrice: '',
  discountPercentage: '0',
  taxPercentage: '0',
})

function localDateString() {
  const date = new Date()
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

function initialValues(invoice) {
  return {
    invoiceNumber: invoice?.invoiceNumber || '',
    vendorId: typeof invoice?.vendor === 'string' ? invoice.vendor : invoice?.vendor?._id || '',
    invoiceDate: invoice?.invoiceDate?.slice(0, 10) || localDateString(),
    dueDate: invoice?.dueDate?.slice(0, 10) || '',
    lineItems: invoice?.lineItems?.map((line) => ({
      description: line.description || '',
      quantity: String(line.quantity ?? '1'),
      unitPrice: String(line.unitPrice ?? ''),
      discountPercentage: String(line.discountPercentage ?? '0'),
      taxPercentage: String(line.taxPercentage ?? '0'),
    })) || [blankLine()],
    subtotal: String(invoice?.declaredAmounts?.subtotal ?? ''),
    discountAmount: String(invoice?.declaredAmounts?.discountAmount ?? ''),
    taxAmount: String(invoice?.declaredAmounts?.taxAmount ?? ''),
    grandTotal: String(invoice?.declaredAmounts?.grandTotal ?? ''),
    notes: invoice?.notes || '',
  }
}

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(new Date(`${value}T00:00:00.000Z`).valueOf()) &&
    new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value
}

function validateDeclaredAmount(value, label) {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new Error(`${label} must be a non-negative amount with at most 2 decimal places.`)
  }
}

export default function InvoiceForm({
  invoice,
  vendors,
  error,
  saving,
  onCancel,
  onSave,
}) {
  const [values, setValues] = useState(() => initialValues(invoice))
  const [validationError, setValidationError] = useState('')

  const preview = useMemo(() => {
    try {
      return { result: calculateInvoiceAmounts(values.lineItems), error: '' }
    } catch (previewError) {
      return { result: null, error: previewError.message }
    }
  }, [values.lineItems])

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  function setLine(index, name, value) {
    setValues((current) => ({
      ...current,
      lineItems: current.lineItems.map((line, lineIndex) =>
        lineIndex === index ? { ...line, [name]: value } : line,
      ),
    }))
  }

  function addLine() {
    setValues((current) => ({ ...current, lineItems: [...current.lineItems, blankLine()] }))
  }

  function removeLine(index) {
    setValues((current) => ({
      ...current,
      lineItems: current.lineItems.filter((_, lineIndex) => lineIndex !== index),
    }))
  }

  function copyCalculatedAmounts() {
    if (!preview.result) return
    setValues((current) => ({
      ...current,
      subtotal: preview.result.subtotal,
      discountAmount: preview.result.discountAmount,
      taxAmount: preview.result.taxAmount,
      grandTotal: preview.result.grandTotal,
    }))
  }

  function submit(event) {
    event.preventDefault()
    try {
      if (!values.invoiceNumber.trim()) throw new Error('Invoice number is required.')
      if (!values.vendorId) throw new Error('Select a vendor.')
      if (!validDate(values.invoiceDate)) throw new Error('Invoice date must be a valid date.')
      if (values.dueDate && !validDate(values.dueDate)) throw new Error('Due date must be a valid date.')
      if (values.lineItems.some((line) => !line.description.trim())) {
        throw new Error('Every line item needs a description.')
      }
      calculateInvoiceAmounts(values.lineItems)
      validateDeclaredAmount(values.subtotal, 'Declared subtotal')
      validateDeclaredAmount(values.discountAmount, 'Declared discount')
      validateDeclaredAmount(values.taxAmount, 'Declared tax')
      validateDeclaredAmount(values.grandTotal, 'Declared grand total')

      const payload = {
        invoiceNumber: values.invoiceNumber.trim(),
        vendorId: values.vendorId,
        invoiceDate: values.invoiceDate,
        lineItems: values.lineItems.map((line) => ({
          description: line.description.trim(),
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          discountPercentage: line.discountPercentage || '0',
          taxPercentage: line.taxPercentage || '0',
        })),
        subtotal: values.subtotal,
        discountAmount: values.discountAmount,
        taxAmount: values.taxAmount,
        grandTotal: values.grandTotal,
      }
      if (values.dueDate) payload.dueDate = values.dueDate
      if (values.notes.trim()) payload.notes = values.notes.trim()
      setValidationError('')
      onSave(payload)
    } catch (submitError) {
      setValidationError(submitError.message)
    }
  }

  return (
    <form className="invoice-form" onSubmit={submit}>
      {(validationError || error) && <ErrorState message={validationError || error} />}
      <section className="form-card">
        <div className="form-card__heading">
          <div>
            <h2>Invoice details</h2>
            <p>Enter the supplier invoice details exactly as received.</p>
          </div>
        </div>
        <div className="form-grid">
          <label className="form-field">
            <span>Invoice number <b aria-hidden="true">*</b></span>
            <input maxLength="100" onChange={(event) => setField('invoiceNumber', event.target.value)} required value={values.invoiceNumber} />
          </label>
          <label className="form-field">
            <span>Vendor <b aria-hidden="true">*</b></span>
            <select onChange={(event) => setField('vendorId', event.target.value)} required value={values.vendorId}>
              <option value="">Select a vendor</option>
              {vendors.map((vendor) => <option key={vendor._id} value={vendor._id}>{vendor.name}</option>)}
            </select>
          </label>
          <label className="form-field">
            <span>Invoice date <b aria-hidden="true">*</b></span>
            <input onChange={(event) => setField('invoiceDate', event.target.value)} required type="date" value={values.invoiceDate} />
          </label>
          <label className="form-field">
            <span>Due date</span>
            <input onChange={(event) => setField('dueDate', event.target.value)} type="date" value={values.dueDate} />
          </label>
        </div>
      </section>

      <section className="form-card">
        <div className="form-card__heading invoice-lines-heading">
          <div>
            <h2>Line items</h2>
            <p>Discount is applied before tax, matching the backend calculation.</p>
          </div>
          <Button onClick={addLine} type="button" variant="secondary">
            <Plus size={15} /> Add line
          </Button>
        </div>
        <div className="line-items">
          {values.lineItems.map((line, index) => (
            <div className="line-item" key={index}>
              <div className="line-item__top">
                <strong>Item {index + 1}</strong>
                <button
                  aria-label={`Remove item ${index + 1}`}
                  className="icon-button icon-button--danger"
                  disabled={values.lineItems.length === 1}
                  onClick={() => removeLine(index)}
                  type="button"
                ><Trash2 size={16} /></button>
              </div>
              <div className="line-item__fields">
                <label className="form-field line-item__description">
                  <span>Description <b aria-hidden="true">*</b></span>
                  <input maxLength="300" onChange={(event) => setLine(index, 'description', event.target.value)} required value={line.description} />
                </label>
                <label className="form-field">
                  <span>Quantity</span>
                  <input inputMode="decimal" onChange={(event) => setLine(index, 'quantity', event.target.value)} placeholder="1.000" step="0.001" type="number" value={line.quantity} />
                </label>
                <label className="form-field">
                  <span>Unit price (₹)</span>
                  <input inputMode="decimal" onChange={(event) => setLine(index, 'unitPrice', event.target.value)} placeholder="0.00" step="0.01" type="number" value={line.unitPrice} />
                </label>
                <label className="form-field">
                  <span>Discount (%)</span>
                  <input inputMode="decimal" onChange={(event) => setLine(index, 'discountPercentage', event.target.value)} step="0.01" type="number" value={line.discountPercentage} />
                </label>
                <label className="form-field">
                  <span>Tax (%)</span>
                  <input inputMode="decimal" onChange={(event) => setLine(index, 'taxPercentage', event.target.value)} step="0.01" type="number" value={line.taxPercentage} />
                </label>
              </div>
              {preview.result?.lines[index] && (
                <div className="line-item__calculated">
                  Calculated line total <strong>{formatScaledCurrency(preview.result.lines[index].finalAmount)}</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="invoice-total-layout">
        <div className="form-card declared-card">
          <div className="form-card__heading">
            <div>
              <h2>Declared invoice amounts</h2>
              <p>Enter values printed on the supplier invoice; they are not auto-corrected.</p>
            </div>
          </div>
          <div className="form-grid">
            {[
              ['subtotal', 'Declared subtotal'],
              ['discountAmount', 'Declared discount'],
              ['taxAmount', 'Declared tax'],
              ['grandTotal', 'Declared grand total'],
            ].map(([name, label]) => (
              <label className="form-field" key={name}>
                <span>{label} (₹) <b aria-hidden="true">*</b></span>
                <input inputMode="decimal" onChange={(event) => setField(name, event.target.value)} placeholder="0.00" required step="0.01" type="number" value={values[name]} />
              </label>
            ))}
          </div>
        </div>
        <aside className="billing-preview">
          <div className="billing-preview__heading">
            <div>
              <h2>Calculated preview</h2>
              <p>Based on your line items</p>
            </div>
            <span className="preview-mark">✓</span>
          </div>
          {preview.result ? (
            <dl className="preview-totals">
              <div><dt>Subtotal</dt><dd>{formatScaledCurrency(preview.result.subtotal)}</dd></div>
              <div><dt>Discount</dt><dd>− {formatScaledCurrency(preview.result.discountAmount)}</dd></div>
              <div><dt>Tax</dt><dd>{formatScaledCurrency(preview.result.taxAmount)}</dd></div>
              <div className="preview-totals__grand"><dt>Expected total</dt><dd>{formatScaledCurrency(preview.result.grandTotal)}</dd></div>
            </dl>
          ) : (
            <p className="preview-error">{preview.error}</p>
          )}
          <Button className="copy-calculated-button" disabled={!preview.result} onClick={copyCalculatedAmounts} type="button" variant="secondary">
            Copy calculated amounts
          </Button>
          <p className="preview-note">The backend remains authoritative; this preview does not replace the declared amounts unless you choose to copy them.</p>
        </aside>
      </section>

      <section className="form-card invoice-notes">
        <label className="form-field">
          <span>Notes (optional)</span>
          <textarea maxLength="2000" onChange={(event) => setField('notes', event.target.value)} rows="3" value={values.notes} />
        </label>
      </section>
      <div className="invoice-submit-actions">
        <Button disabled={saving} onClick={onCancel} type="button" variant="secondary">Cancel</Button>
        <Button disabled={saving} type="submit">{saving ? 'Saving invoice…' : invoice ? 'Save changes and audit' : 'Create and audit invoice'}</Button>
      </div>
    </form>
  )
}
