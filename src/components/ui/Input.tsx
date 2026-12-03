import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

export interface InputProps extends ComponentPropsWithRef<'input'> {
  label?: string
  helperText?: string
  error?: string
}

export default function Input({
  id,
  label,
  helperText,
  error,
  required,
  disabled,
  className,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const helperId = `${inputId}-helper`
  const errorId = `${inputId}-error`

  const describedBy =
    [ariaDescribedBy, helperText ? helperId : undefined, error ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className="flex w-full flex-col gap-2">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-foreground">
          {label}

          {required && (
            <span className="ml-1 text-status-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <input
        {...props}
        id={inputId}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
        className={cn(
          'border-line-strong bg-panel text-foreground',
          'h-11 w-full min-w-0 rounded-md border px-3 text-sm',
          'placeholder:text-muted',
          'transition-colors duration-150 ease-ui',
          'focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'read-only:bg-panel-elevated',
          error && 'border-status-error focus:border-status-error focus:ring-status-error/20',
          className,
        )}
      />

      {helperText && (
        <p id={helperId} className="text-xs text-muted">
          {helperText}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-status-error">
          {error}
        </p>
      )}
    </div>
  )
}
