import { BrowserRouter, Route, Routes } from 'react-router-dom'

import MainLayout from '@/layouts/MainLayout'

import HomePage from '@/pages/home/HomePage'
import DemoPage from '@/pages/demo/DemoPage'
import PricingPage from '@/pages/pricing/PricingPage'
import AboutPage from '@/pages/about/AboutPage'
import OrderPage from '@/pages/order/OrderPage'
import NotFoundPage from '@/pages/not-found/NotFoundPage'

import { ROUTES } from '@/constants/routes'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route path={ROUTES.DEMO} element={<DemoPage />} />

          <Route path={ROUTES.PRICING} element={<PricingPage />} />

          <Route path={ROUTES.ABOUT} element={<AboutPage />} />

          <Route path={ROUTES.ORDER} element={<OrderPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
