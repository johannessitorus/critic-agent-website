import { ArrowUp } from 'lucide-react'

import Container from '@/components/common/Container'
import Logo from '@/components/common/Logo'

import NavigationLink from '@/components/navigation/NavigationLink'

import { BRAND } from '@/constants/brand'

import { FOOTER_TECHNOLOGIES, NAVIGATION_ITEMS } from '@/constants/navigation'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  const handleBackToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'instant' : 'smooth',
    })
  }

  return (
    <footer className="border-t border-line bg-panel">
      <Container size="xl">
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12 lg:py-16">
          {/* Brand information */}
          <div className="flex flex-col gap-4 sm:col-span-2">
            <Logo size="md" showTagline />

            <p className="max-w-sm text-sm leading-relaxed text-secondary">{BRAND.description}</p>

            <p className="max-w-sm text-xs leading-relaxed text-muted">
              A developer-focused tool for evaluating and refining AI-generated Laravel controllers.
            </p>
          </div>

          {/* Navigation */}
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-base font-semibold text-foreground">Navigation</h2>

            <nav aria-label="Navigasi footer" className="flex flex-col gap-3">
              {NAVIGATION_ITEMS.map((item) => (
                <NavigationLink
                  key={item.path}
                  label={item.label}
                  path={item.path}
                  variant="footer"
                />
              ))}
            </nav>
          </div>

          {/* Technology */}
          <div className="flex flex-col gap-4">
            <h2 className="font-display text-base font-semibold text-foreground">Technology</h2>

            <ul className="flex flex-col gap-3 text-sm text-secondary">
              {FOOTER_TECHNOLOGIES.map((technology) => (
                <li key={technology}>{technology}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer bottom */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-line py-6 sm:flex-row">
          <p className="text-center text-xs text-muted sm:text-left">
            © {CURRENT_YEAR} {BRAND.name}. All rights reserved.
          </p>

          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm text-secondary transition-colors duration-200 hover:text-brand-light focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
            Back to top
          </button>
        </div>
      </Container>
    </footer>
  )
}
