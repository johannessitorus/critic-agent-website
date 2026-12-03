import { useEffect, useId, useRef, useState } from 'react'

import { Menu, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'

import Container from '@/components/common/Container'
import Logo from '@/components/common/Logo'

import DesktopNav from '@/components/navigation/DesktopNav'
import MobileNav from '@/components/navigation/MobileNav'
import NavigationActions from '@/components/navigation/NavigationActions'

import useScrolled from '@/hooks/useScrolled'
import { cn } from '@/utils/cn'

export default function Navbar() {
  const location = useLocation()
  const isScrolled = useScrolled(16)

  const mobileMenuId = useId()

  const menuButtonRef = useRef<HTMLButtonElement>(null)

  const [openLocationKey, setOpenLocationKey] = useState<string | null>(null)

  const isMobileMenuOpen = openLocationKey === location.key

  const closeMobileMenu = () => {
    setOpenLocationKey(null)
  }

  const toggleMobileMenu = () => {
    setOpenLocationKey((current) => (current === location.key ? null : location.key))
  }

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenLocationKey(null)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    const desktopMediaQuery = window.matchMedia('(min-width: 1024px)')

    const handleBreakpointChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setOpenLocationKey(null)
      }
    }

    desktopMediaQuery.addEventListener('change', handleBreakpointChange)

    return () => {
      desktopMediaQuery.removeEventListener('change', handleBreakpointChange)
    }
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full border-b',
        'transition-colors duration-200 ease-ui',
        isScrolled ? 'border-line bg-app/90 shadow-lg backdrop-blur-xl' : 'border-line bg-app',
      )}
    >
      <Container size="xl">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <Logo onClick={closeMobileMenu} />

          <DesktopNav />

          <NavigationActions className="hidden lg:flex" />

          <button
            ref={menuButtonRef}
            type="button"
            aria-label={isMobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isMobileMenuOpen}
            aria-controls={mobileMenuId}
            onClick={toggleMobileMenu}
            className={cn(
              'border-line-strong text-foreground hover:bg-panel-hover',
              'focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none',
              'inline-flex size-11 shrink-0 items-center justify-center rounded-md border',
              'transition-colors duration-200 lg:hidden',
            )}
          >
            {isMobileMenuOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Container>

      <MobileNav
        key={location.key}
        id={mobileMenuId}
        isOpen={isMobileMenuOpen}
        onClose={closeMobileMenu}
      />
    </header>
  )
}
