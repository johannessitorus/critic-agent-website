import { ArrowRight } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

import { NAVIGATION_ACTIONS } from '@/constants/navigation'
import { cn } from '@/utils/cn'

interface NavigationActionsProps {
  mobile?: boolean
  onNavigate?: () => void
  className?: string
}

export default function NavigationActions({
  mobile = false,
  onNavigate,
  className,
}: NavigationActionsProps) {
  const baseClassName = cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-md px-4 text-sm font-medium',
    'transition-colors duration-200 ease-ui',
    'focus-visible:ring-brand focus-visible:ring-2 focus-visible:outline-none',
    mobile ? 'h-12 w-full' : 'h-10',
  )

  return (
    <div
      className={cn('flex shrink-0 gap-3', mobile ? 'w-full flex-col' : 'items-center', className)}
    >
      <NavLink
        to={NAVIGATION_ACTIONS.order.path}
        onClick={onNavigate}
        className={({ isActive }) =>
          cn(
            baseClassName,
            'border',
            isActive
              ? 'border-brand bg-brand/10 text-brand-light'
              : 'border-line-strong text-foreground hover:bg-panel-hover',
          )
        }
      >
        {NAVIGATION_ACTIONS.order.label}
      </NavLink>

      <Link
        to={NAVIGATION_ACTIONS.demo.path}
        onClick={onNavigate}
        className={cn(baseClassName, 'bg-brand font-semibold text-inverse hover:bg-brand-hover')}
      >
        {NAVIGATION_ACTIONS.demo.label}

        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  )
}
