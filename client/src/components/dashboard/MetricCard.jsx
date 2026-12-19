import { ArrowDownRight, ArrowUpRight, CircleDollarSign } from 'lucide-react'

export default function MetricCard({
  label,
  value,
  detail,
  tone = 'default',
  icon: Icon = CircleDollarSign,
  direction,
}) {
  const DirectionIcon = direction === 'up' ? ArrowUpRight : ArrowDownRight
  return (
    <article className={`metric-card metric-card--${tone}`}>
      <div className="metric-card__top">
        <span className="metric-card__icon">
          <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
        </span>
        {direction && (
          <span className={`metric-card__direction metric-card__direction--${direction}`}>
            <DirectionIcon size={14} aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="metric-card__label">{label}</p>
      <strong className="metric-card__value">{value}</strong>
      {detail && <span className="metric-card__detail">{detail}</span>}
    </article>
  )
}
