import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'outline'

type BadgeSize = 'sm' | 'md' | 'lg'

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  variant?: BadgeVariant
  size?: BadgeSize
  dot?: boolean
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: 'border-line bg-panel-elevated text-foreground',

  primary: 'border-brand/25 bg-brand/10 text-brand-light',

  success: 'border-status-success/25 bg-status-success/10 text-status-success',

  warning: 'border-status-warning/25 bg-status-warning/10 text-status-warning',

  danger: 'border-status-error/25 bg-status-error/10 text-status-error',

  info: 'border-status-info/25 bg-status-info/10 text-status-info',

  outline: 'border-line-strong bg-transparent text-secondary',
}

const badgeSizes: Record<BadgeSize, string> = {
  sm: 'gap-1 px-2 py-0.5 text-[10px]',
  md: 'gap-1.5 px-2.5 py-1 text-xs',
  lg: 'gap-2 px-3 py-1.5 text-sm',
}

export default function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        'inline-flex w-fit items-center rounded-full border',
        'font-medium whitespace-nowrap',
        '[&_svg]:size-3 [&_svg]:shrink-0',
        badgeVariants[variant],
        badgeSizes[size],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}

      {children}
    </span>
  )
}
