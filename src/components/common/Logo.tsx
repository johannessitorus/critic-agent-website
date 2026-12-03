import { Link } from 'react-router-dom'

import logo from '@/assets/images/logo.svg'
import { BRAND } from '@/constants/brand'
import { ROUTES } from '@/constants/routes'
import { cn } from '@/utils/cn'

type LogoSize = 'sm' | 'md' | 'lg'

export interface LogoProps {
  size?: LogoSize
  showText?: boolean
  showTagline?: boolean
  clickable?: boolean
  className?: string
  onClick?: () => void
}

const iconSizes: Record<LogoSize, string> = {
  sm: 'size-7',
  md: 'size-9',
  lg: 'size-12',
}

const textSizes: Record<LogoSize, string> = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
}

export default function Logo({
  size = 'md',
  showText = true,
  showTagline = false,
  clickable = true,
  className,
  onClick,
}: LogoProps) {
  const content = (
    <>
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        width={64}
        height={64}
        className={cn('shrink-0', iconSizes[size])}
      />

      {showText && (
        <div className="flex flex-col">
          <span
            className={cn(
              'font-display leading-tight font-bold tracking-tight whitespace-nowrap text-foreground',
              textSizes[size],
            )}
          >
            Critic <span className="text-brand-light">Agent</span>
          </span>

          {showTagline && <span className="mt-1 text-xs text-muted">{BRAND.tagline}</span>}
        </div>
      )}
    </>
  )

  const logoClassName = cn('inline-flex w-fit shrink-0 items-center gap-2.5', className)

  if (clickable) {
    return (
      <Link
        to={ROUTES.HOME}
        onClick={onClick}
        aria-label={`${BRAND.name} — Home`}
        className={cn(
          logoClassName,
          'rounded-md focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none',
        )}
      >
        {content}
      </Link>
    )
  }

  return (
    <div
      className={logoClassName}
      role={showText ? undefined : 'img'}
      aria-label={showText ? undefined : BRAND.name}
    >
      {content}
    </div>
  )
}
