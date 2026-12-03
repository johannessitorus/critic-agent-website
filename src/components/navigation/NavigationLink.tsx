import { NavLink } from 'react-router-dom'

import { ROUTES } from '@/constants/routes'
import { cn } from '@/utils/cn'

interface NavigationLinkProps {
  label: string
  path: string
  variant?: 'desktop' | 'mobile' | 'footer'
  onClick?: () => void
  className?: string
}

const variantClasses = {
  desktop: 'inline-flex h-10 items-center rounded-md px-3 text-sm font-medium xl:px-4',

  mobile: 'flex min-h-12 w-full items-center rounded-lg px-4 text-base font-medium',

  footer: 'inline-flex w-fit items-center rounded-sm text-sm',
}

export default function NavigationLink({
  label,
  path,
  variant = 'desktop',
  onClick,
  className,
}: NavigationLinkProps) {
  return (
    <NavLink
      to={path}
      end={path === ROUTES.HOME}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          variantClasses[variant],

          'transition-colors duration-200 ease-ui',

          'focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none',

          variant === 'footer'
            ? isActive
              ? 'text-brand-light'
              : 'text-secondary hover:text-brand-light'
            : isActive
              ? 'bg-brand/10 text-brand-light'
              : 'text-secondary hover:bg-panel-hover hover:text-foreground',

          className,
        )
      }
    >
      {label}
    </NavLink>
  )
}
