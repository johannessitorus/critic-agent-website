import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

type ContainerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'

export interface ContainerProps extends ComponentPropsWithRef<'div'> {
  size?: ContainerSize
  padded?: boolean
}

const containerSizes: Record<ContainerSize, string> = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  full: 'max-w-none',
}

export default function Container({
  size = 'xl',
  padded = true,
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      {...props}
      className={cn(
        'mx-auto w-full min-w-0',
        containerSizes[size],
        padded && 'px-4 sm:px-6 lg:px-8',
        className,
      )}
    />
  )
}
