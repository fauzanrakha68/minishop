import { Link, Outlet } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'

export default function Layout() {
  const { totalItems } = useCart()

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 bg-ink/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-display text-2xl font-black tracking-tight">
            MINI<span className="text-accent">SHOP</span>.
          </Link>
  
          <nav className="flex items-center gap-5 text-sm font-medium uppercase">
            <Link to="/" className="hover:text-accent">
              Produk
            </Link>
            <Link to="/cart" className="relative" aria-label="Keranjang">
              <ShoppingCart className="h-6 w-6" />
              {totalItems > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </header>
  
      <main>
        <Outlet />
      </main>
    </div>
  )
}