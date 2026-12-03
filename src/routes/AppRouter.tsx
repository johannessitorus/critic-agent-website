import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'
import ContentErrorBoundary from '@/components/common/ContentErrorBoundary'
import Section from '@/components/common/Section'
import Button from '@/components/ui/Button'

import HomePage from '@/pages/home/HomePage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

import { ROUTES } from '@/constants/routes'

const DemoPage = lazy(() => import('@/pages/demo/DemoPage'))
const PricingPage = lazy(() => import('@/pages/pricing/PricingPage'))
const AboutPage = lazy(() => import('@/pages/about/AboutPage'))
const OrderPage = lazy(() => import('@/pages/order/OrderPage'))
const OrderStatusPage = lazy(() => import('@/pages/order/OrderStatusPage'))

function DeferredPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ContentErrorBoundary
      fallback={
        <Section spacing="md">
          <h1 className="text-3xl">{title} unavailable</h1>
          <p role="alert" className="mt-2 mb-4 text-secondary">
            Halaman gagal dimuat. Muat ulang halaman untuk mencoba kembali.
          </p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </Section>
      }
    >
      <Suspense
        fallback={
          <p role="status" className="px-4 py-10 text-center text-secondary">
            Memuat {title}…
          </p>
        }
      >
        {children}
      </Suspense>
    </ContentErrorBoundary>
  )
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route
            path={ROUTES.DEMO}
            element={
              <DeferredPage key={ROUTES.DEMO} title="Interactive Demo">
                <DemoPage />
              </DeferredPage>
            }
          />

          <Route
            path={ROUTES.PRICING}
            element={
              <DeferredPage key={ROUTES.PRICING} title="Pricing">
                <PricingPage />
              </DeferredPage>
            }
          />

          <Route
            path={ROUTES.ABOUT}
            element={
              <DeferredPage key={ROUTES.ABOUT} title="About">
                <AboutPage />
              </DeferredPage>
            }
          />

          <Route
            path={ROUTES.ORDER}
            element={
              <DeferredPage key={ROUTES.ORDER} title="Order">
                <OrderPage />
              </DeferredPage>
            }
          />
          <Route
            path={ROUTES.ORDER_STATUS}
            element={
              <DeferredPage key={ROUTES.ORDER_STATUS} title="Order Status">
                <OrderStatusPage />
              </DeferredPage>
            }
          />
          <Route
            path={ROUTES.PAYMENT_STATUS}
            element={
              <DeferredPage key={ROUTES.PAYMENT_STATUS} title="Payment Status">
                <OrderStatusPage payment />
              </DeferredPage>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
