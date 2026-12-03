import NavigationLink from '@/components/navigation/NavigationLink'

import { PRIMARY_NAVIGATION_ITEMS } from '@/constants/navigation'

export default function DesktopNav() {
  return (
    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
      {PRIMARY_NAVIGATION_ITEMS.map((item) => (
        <NavigationLink key={item.path} label={item.label} path={item.path} variant="desktop" />
      ))}
    </nav>
  )
}
