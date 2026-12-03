import { cn } from '@/utils/cn'

export function getNavigationClassName(isActive: boolean, className?: string) {
  return cn(
    'rounded-md text-sm font-medium',
    'transition-colors duration-200 ease-ui',
    'focus-visible:ring-brand focus-visible:ring-2 focus-visible:outline-none',
    isActive
      ? 'bg-brand/10 text-brand-light'
      : 'text-secondary hover:bg-panel-hover hover:text-foreground',
    className,
  )
}
