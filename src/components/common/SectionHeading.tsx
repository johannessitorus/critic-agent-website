import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

export interface SectionHeadingProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  eyebrow?: string
  title: string
  description?: string
  align?: 'left' | 'center'
  as?: 'h1' | 'h2' | 'h3'
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  as: Heading = 'h2',
  className,
  ...props
}: SectionHeadingProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex max-w-3xl flex-col gap-3',
        align === 'center' && 'mx-auto items-center text-center',
        className,
      )}
    >
      {eyebrow && (
        <span className="font-mono text-xs font-medium tracking-widest text-brand-light uppercase">
          {eyebrow}
        </span>
      )}

      <Heading className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
        {title}
      </Heading>

      {description && (
        <p className="max-w-2xl text-base leading-relaxed text-secondary sm:text-lg">
          {description}
        </p>
      )}
    </div>
  )
}
