import { motion, useReducedMotion } from 'motion/react'

import NavigationActions from '@/components/navigation/NavigationActions'
import NavigationLink from '@/components/navigation/NavigationLink'

import { PRIMARY_NAVIGATION_ITEMS } from '@/constants/navigation'

interface MobileNavProps {
  id: string
  isOpen: boolean
  onClose: () => void
}

export default function MobileNav({ id, isOpen, onClose }: MobileNavProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <motion.div
      id={id}
      initial={false}
      animate={
        isOpen
          ? {
              height: 'auto',
              opacity: 1,
            }
          : {
              height: 0,
              opacity: 0,
            }
      }
      transition={{
        duration: prefersReducedMotion ? 0 : 0.22,
        ease: [0.22, 1, 0.36, 1],
      }}
      inert={!isOpen}
      aria-hidden={!isOpen}
      className="overflow-hidden lg:hidden"
    >
      <div className="border-t border-line bg-panel">
        <nav
          aria-label="Navigasi mobile"
          className="mx-auto flex max-h-[calc(100dvh-72px)] max-w-screen-xl flex-col gap-2 overflow-y-auto px-4 py-4 sm:px-6"
        >
          {PRIMARY_NAVIGATION_ITEMS.map((item) => (
            <NavigationLink
              key={item.path}
              label={item.label}
              path={item.path}
              variant="mobile"
              onClick={onClose}
            />
          ))}

          <div className="my-2 border-t border-line" />

          <NavigationActions mobile onNavigate={onClose} />
        </nav>
      </div>
    </motion.div>
  )
}
