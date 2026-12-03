import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'
import ContentErrorBoundary from '@/components/common/ContentErrorBoundary'
import Section from '@/components/common/Section'
import Button from '@/components/ui/Button'

import HomePage from '@/pages/home/HomePage'
import PricingPage from '@/pages/pricing/PricingPage'
import AboutPage from '@/pages/about/AboutPage'
import OrderPage from '@/pages/order/OrderPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

import { ROUTES } from '@/constants/routes'

const DemoPage = lazy(() => import('@/pages/demo/DemoPage'))

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route
            path={ROUTES.DEMO}
            element={
              <ContentErrorBoundary
                fallback={
                  <Section spacing="md">
                    <h1 className="text-3xl">Interactive Demo unavailable</h1>
                    <p role="alert" className="mt-2 mb-4 text-secondary">
                      Halaman demo gagal dimuat. Muat ulang halaman untuk mencoba kembali.
                    </p>
                    <Button onClick={() => window.location.reload()}>Reload Page</Button>
                  </Section>
                }
              >
                <Suspense
                  fallback={
                    <p role="status" className="px-4 py-10 text-center text-secondary">
                      Memuat interactive demo…
                    </p>
                  }
                >
                  <DemoPage />
                </Suspense>
              </ContentErrorBoundary>
            }
          />

          <Route path={ROUTES.PRICING} element={<PricingPage />} />

          <Route path={ROUTES.ABOUT} element={<AboutPage />} />

          <Route path={ROUTES.ORDER} element={<OrderPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
