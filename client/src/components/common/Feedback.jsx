import { AlertCircle, CheckCircle2, LoaderCircle } from 'lucide-react'

export function LoadingState({ label = 'Loading data' }) {
  return (
    <div className="feedback feedback--loading" role="status">
      <LoaderCircle size={19} aria-hidden="true" />
      <span>{label}…</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="feedback feedback--error" role="alert">
      <AlertCircle size={19} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button className="text-button" type="button" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  )
}

export function SuccessMessage({ children }) {
  return (
    <div className="feedback feedback--success" role="status">
      <CheckCircle2 size={18} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__mark" aria-hidden="true">
        <CheckCircle2 size={23} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  )
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  return (
    <button
      className={`button button--${variant} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
