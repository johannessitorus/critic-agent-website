import { ROUTES } from '@/constants/routes'

export interface NavigationItem {
  label: string
  path: string
}

export const NAVIGATION_ITEMS: NavigationItem[] = [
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
]

export const PRIMARY_NAVIGATION_ITEMS = NAVIGATION_ITEMS.filter(
  (item) => item.path !== ROUTES.ORDER,
)

export const NAVIGATION_ACTIONS = {
  order: {
    label: 'Order',
    path: ROUTES.ORDER,
  },
  demo: {
    label: 'Try Demo',
    path: ROUTES.DEMO,
  },
} as const

export const FOOTER_TECHNOLOGIES = ['Laravel', 'Python', 'Qwen2.5-7B-Instruct', 'Ollama'] as const
