import type { ComponentPropsWithRef } from 'react'
import Container from '@/components/common/Container'
import type { ContainerProps } from '@/components/common/Container'
import { cn } from '@/utils/cn'

type SectionVariant = 'default' | 'surface' | 'elevated' | 'brand'

type SectionSpacing = 'none' | 'sm' | 'md' | 'lg' | 'xl'

export interface SectionProps extends ComponentPropsWithRef<'section'> {
  variant?: SectionVariant
  spacing?: SectionSpacing
  containerSize?: ContainerProps['size']
  contained?: boolean
  bordered?: boolean
  containerClassName?: string
}

const sectionVariants: Record<SectionVariant, string> = {
  default: 'bg-app',
  surface: 'bg-panel',
  elevated: 'bg-panel-elevated',
  brand: 'bg-brand/10',
}

const sectionSpacings: Record<SectionSpacing, string> = {
  none: 'py-0',
  sm: 'py-6 lg:py-8',
  md: 'py-10 lg:py-14',
  lg: 'py-14 lg:py-20',
  xl: 'py-20 lg:py-28',
}

export default function Section({
  variant = 'default',
  spacing = 'lg',
  containerSize = 'xl',
  contained = true,
  bordered = false,
  containerClassName,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      className={cn(
        'relative w-full',
        sectionVariants[variant],
        sectionSpacings[spacing],
        bordered && 'border-y border-line',
        className,
      )}
    >
      {contained ? (
        <Container size={containerSize} className={containerClassName}>
          {children}
        </Container>
      ) : (
        children
      )}
    </section>
  )
}
