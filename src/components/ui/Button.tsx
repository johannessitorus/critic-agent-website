import type { ComponentPropsWithRef } from 'react'
import { LoaderCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'

type ButtonSize = 'sm' | 'md' | 'lg' | 'icon'

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
  isLoading?: boolean
  fullWidth?: boolean
}

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-inverse hover:bg-brand-hover',

  secondary: 'bg-panel-elevated text-foreground hover:bg-panel-hover',

  outline: 'border border-line-strong bg-transparent text-foreground hover:bg-panel-hover',

  ghost: 'bg-transparent text-secondary hover:bg-panel-hover hover:text-foreground',

  danger: 'bg-status-error text-inverse hover:bg-status-error/85',
}

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-8 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2.5 px-6 text-base',
  icon: 'size-10',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        'rounded-md font-medium whitespace-nowrap',
        'transition-colors duration-150 ease-ui',
        'disabled:pointer-events-none disabled:opacity-50',
        '[&_svg]:pointer-events-none [&_svg]:shrink-0',
        '[&_svg]:size-4',
        buttonVariants[variant],
        buttonSizes[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      {isLoading ? (
        <>
          <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {size !== 'icon' && children}
        </>
      ) : (
        children
      )}
    </button>
  )
}
