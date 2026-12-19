import { Building2, Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EmptyState } from '../common/Feedback.jsx'

export default function VendorTable({ vendors, onEdit, onDelete }) {
  if (!vendors.length) {
    return (
      <EmptyState
        description="Try a different search or add your first vendor."
        title="No vendors found"
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Vendor</th>
            <th>Contact</th>
            <th>GSTIN</th>
            <th>Address</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {vendors.map((vendor) => (
            <tr key={vendor._id}>
              <td>
                <Link className="vendor-name-link" to={`/vendors/${vendor._id}`}>
                  <span className="vendor-avatar"><Building2 size={16} /></span>
                  <span className="table-primary">{vendor.name}</span>
                </Link>
              </td>
              <td>
                <span className="table-secondary">{vendor.email || '—'}</span>
                {vendor.phoneNumber && <span className="table-subline">{vendor.phoneNumber}</span>}
              </td>
              <td>{vendor.gstin || '—'}</td>
              <td className="table-address">{vendor.address || '—'}</td>
              <td>
                <div className="row-actions">
                  <button
                    aria-label={`Edit ${vendor.name}`}
                    className="icon-button"
                    onClick={() => onEdit(vendor)}
                    type="button"
                  ><Pencil size={16} /></button>
                  <button
                    aria-label={`Delete ${vendor.name}`}
                    className="icon-button icon-button--danger"
                    onClick={() => onDelete(vendor)}
                    type="button"
                  ><Trash2 size={16} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
