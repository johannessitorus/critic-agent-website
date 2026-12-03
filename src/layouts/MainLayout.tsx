import { NavLink, Outlet } from 'react-router-dom'
import { NAVIGATION_ITEMS } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

const CURRENT_YEAR = new Date().getFullYear()

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-app text-foreground">
      <header className="border-b border-line">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex max-w-site flex-wrap items-center gap-6 px-6 py-5"
        >
          {NAVIGATION_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === ROUTES.HOME}
              className={({ isActive }) =>
                isActive
                  ? 'font-medium text-brand-light'
                  : 'text-secondary transition-colors hover:text-foreground'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-site flex-1 px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-line px-6 py-6 text-center text-sm text-muted">
        © {CURRENT_YEAR} Critic Agent
      </footer>
    </div>
  )
}
