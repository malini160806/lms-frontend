import { cn } from '@/utils/cn'

export function FormField({ label, labelExtra, error, hint, children, htmlFor }) {
  return (
    <div className="field">
      {label && (
        <div className="field__label-row">
          <label className="field__label" htmlFor={htmlFor}>
            {label}
          </label>
          {labelExtra}
        </div>
      )}
      {children}
      {error ? (
        <span className="field__error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="field__hint">{hint}</span>
      ) : null}
    </div>
  )
}

export function Input({ className, hasError, ...props }) {
  return <input className={cn('input', hasError && 'has-error', className)} {...props} />
}
