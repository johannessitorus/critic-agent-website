import { ROUTES } from '@/constants/routes'

export const NAVIGATION_ITEMS = [
  {
    label: 'Home',
    path: ROUTES.HOME,
  },
  {
    label: 'Demo',
    path: ROUTES.DEMO,
  },
  {
    label: 'Pricing',
    path: ROUTES.PRICING,
  },
  {
    label: 'About',
    path: ROUTES.ABOUT,
  },
  {
    label: 'Order',
    path: ROUTES.ORDER,
  },
] as const
