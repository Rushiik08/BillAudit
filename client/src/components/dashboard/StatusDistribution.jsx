const statuses = [
  { key: 'verified', label: 'Verified', color: 'green' },
  { key: 'flagged', label: 'Flagged', color: 'red' },
  { key: 'resolved', label: 'Resolved', color: 'blue' },
  { key: 'pending', label: 'Pending', color: 'neutral' },
]

export default function StatusDistribution({ summary }) {
  const counts = summary?.invoiceCountsByAuditStatus || {}
  const total = Number(summary?.totalInvoices || 0)

  return (
    <div className="distribution">
      <div className="distribution__bar" aria-label="Invoice status distribution">
        {statuses.map(({ key, label, color }) => {
          const count = counts[key] || 0
          const width = total ? (count / total) * 100 : 0
          return (
            <span
              aria-label={`${label}: ${count}`}
              className={`distribution__segment distribution__segment--${color}`}
              key={key}
              style={{ width: `${width}%` }}
              title={`${label}: ${count}`}
            />
          )
        })}
      </div>
      <div className="distribution__legend">
        {statuses.map(({ key, label, color }) => (
          <div className="distribution__item" key={key}>
            <span className={`distribution__dot distribution__dot--${color}`} />
            <span>{label}</span>
            <strong>{counts[key] || 0}</strong>
          </div>
        ))}
      </div>
    </div>
  )
}
