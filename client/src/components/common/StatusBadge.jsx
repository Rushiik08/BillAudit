const labels = {
  verified: 'Verified',
  flagged: 'Flagged',
  resolved: 'Resolved',
  pending: 'Pending',
}

export default function StatusBadge({ status = 'pending' }) {
  const normalized = labels[status] ? status : 'pending'
  return (
    <span className={`status-badge status-badge--${normalized}`}>
      <span className="status-badge__dot" aria-hidden="true" />
      {labels[normalized]}
    </span>
  )
}
