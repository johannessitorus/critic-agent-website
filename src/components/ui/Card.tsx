import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

type CardVariant = 'default' | 'elevated' | 'outline' | 'featured'

type CardPadding = 'none' | 'sm' | 'md' | 'lg'

export interface CardProps extends ComponentPropsWithRef<'div'> {
  variant?: CardVariant
  padding?: CardPadding
  hoverable?: boolean
}

const cardVariants: Record<CardVariant, string> = {
  default: 'border-line bg-panel',

  elevated: 'border-line bg-panel-elevated shadow-lg',

  outline: 'border-line-strong bg-transparent',

  featured: 'border-brand bg-panel',
}

const cardPaddings: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
}

export function Card({
  variant = 'default',
  padding = 'md',
  hoverable = false,
  className,
  ...props
}: CardProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex flex-col gap-4 rounded-xl border text-foreground',
        'transition-colors duration-200 ease-ui',
        cardVariants[variant],
        cardPaddings[padding],
        hoverable && 'hover:border-brand/50',
        className,
      )}
    />
  )
}

export function CardHeader({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={cn('flex flex-col gap-2', className)} />
}

export function CardTitle({ className, ...props }: ComponentPropsWithRef<'h3'>) {
  return (
    <h3
      {...props}
      className={cn('font-display text-xl font-semibold text-foreground', className)}
    />
  )
}

export function CardDescription({ className, ...props }: ComponentPropsWithRef<'p'>) {
  return <p {...props} className={cn('text-sm leading-relaxed text-secondary', className)} />
}

export function CardContent({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={cn('min-w-0 flex-1', className)} />
}

export function CardFooter({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div {...props} className={cn('flex flex-wrap items-center gap-3', className)} />
}
