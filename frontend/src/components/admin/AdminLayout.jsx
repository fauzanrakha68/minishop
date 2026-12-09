import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAdmin } from '../../context/AdminAuthContext.jsx'

const linkClass = ({ isActive }) =>
  `px-1 pb-0.5 hover:text-accent ${isActive ? 'border-b-2 border-accent text-accent' : ''}`

export default function AdminLayout() {
  const { isAuthed, user, logout } = useAdmin()
  const location = useLocation()

  if (!isAuthed) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/admin/products" className="font-display text-xl font-black tracking-tight">
            MINI<span className="text-accent">SHOP</span>
            <span className="ml-2 text-xs font-semibold uppercase text-white/60">Admin</span>
          </Link>

          <nav className="flex items-center gap-5 text-sm font-medium uppercase">
            <NavLink to="/admin/products" className={linkClass}>
              Produk
            </NavLink>
            <NavLink to="/admin/orders" className={linkClass}>
              Order
            </NavLink>
            <Link to="/" className="text-white/60 hover:text-accent">
              Toko
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1 text-white/70 hover:text-accent"
              title={user?.email}
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}