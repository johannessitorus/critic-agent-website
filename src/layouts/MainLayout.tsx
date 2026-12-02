import { NavLink, Outlet } from 'react-router-dom'
import { NAVIGATION_ITEMS } from '@/constants/navigation'
import { ROUTES } from '@/constants/routes'

const CURRENT_YEAR = new Date().getFullYear()

export default function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
      <header className="border-b border-neutral-800">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-6 py-5"
        >
          {NAVIGATION_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === ROUTES.HOME}
              className={({ isActive }) =>
                isActive ? 'text-emerald-400' : 'text-neutral-400 hover:text-white'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12">
        <Outlet />
      </main>

      <footer className="border-t border-neutral-800 px-6 py-6 text-center text-sm text-neutral-500">
        © {CURRENT_YEAR} Critic Agent
      </footer>
    </div>
  )
}
