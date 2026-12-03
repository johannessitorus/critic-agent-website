import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  label?: string
  helperText?: string
  error?: string
}

export default function Textarea({
  id,
  label,
  helperText,
  error,
  required,
  disabled,
  className,
  rows = 4,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const generatedId = useId()
  const textareaId = id ?? generatedId
  const helperId = `${textareaId}-helper`
  const errorId = `${textareaId}-error`

  const describedBy =
    [ariaDescribedBy, helperText ? helperId : undefined, error ? errorId : undefined]
      .filter(Boolean)
      .join(' ') || undefined

  return (
    <div className="flex w-full flex-col gap-2">
      {label && (
        <label htmlFor={textareaId} className="text-sm font-medium text-foreground">
          {label}

          {required && (
            <span className="ml-1 text-status-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      <textarea
        {...props}
        id={textareaId}
        rows={rows}
        required={required}
        disabled={disabled}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
        className={cn(
          'border-line-strong bg-panel text-foreground',
          'min-h-24 w-full min-w-0 resize-y rounded-md border',
          'px-3 py-3 text-sm leading-relaxed',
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
