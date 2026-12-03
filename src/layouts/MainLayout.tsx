import { Outlet } from 'react-router-dom'

import ScrollRestoration from '@/components/common/ScrollRestoration'
import Footer from '@/components/footer/Footer'
import Navbar from '@/components/navigation/Navbar'

export default function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-app text-foreground">
      <ScrollRestoration />

      {/* Accessibility skip link */}
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-md bg-brand px-4 py-3 font-medium text-inverse focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="w-full min-w-0 flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  )
}
