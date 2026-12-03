import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

type ActionLinkProps = {
  children: ReactNode
  variant?: 'primary' | 'outline'
  className?: string
  'aria-describedby'?: string
} & ({ to: string; href?: never } | { href: string; to?: never })

export default function ActionLink({
  children,
  variant = 'primary',
  className,
  'aria-describedby': describedBy,
  href,
  to,
}: ActionLinkProps) {
  const classes = cn(
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-center text-sm font-semibold transition-colors duration-150 ease-ui',
    variant === 'primary'
      ? 'bg-brand text-inverse hover:bg-brand-hover'
      : 'border border-line-strong text-foreground hover:bg-panel-hover',
    className,
  )
  const content = (
    <>
      {children}
      <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
    </>
  )

  return to !== undefined ? (
    <Link to={to} className={classes} aria-describedby={describedBy}>
      {content}
    </Link>
  ) : (
    <a href={href} className={classes} aria-describedby={describedBy}>
      {content}
    </a>
  )
}
