import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import CartPage from './pages/CartPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import OrderSuccessPage from './pages/OrderSuccessPage.jsx'

function Placeholder() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-4 py-12">
        <h1 className="sticker-title text-5xl md:text-6xl">Produk</h1>
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n}>
              <div className="aspect-square bg-neutral-600" />
              <p className="mt-2 text-sm">Nama Produk {n}</p>
              <p className="text-xs text-white/50">Rp100.000</p>
            </div>
          ))}
        </div>
      </section>

      <section className="zine-section">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="sticker-title text-5xl md:text-6xl">Pilihan</h2>
          <div className="mt-6 flex items-center gap-4">
            <button className="pill-btn">Tambah ke keranjang</button>
            <div className="flex items-center gap-1.5">
              <span className="dot dot-active" />
              <span className="dot" />
              <span className="dot" />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<CatalogPage />} />
      </Route>
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order/:orderNumber" element={<OrderSuccessPage />} />
    </Routes>
    
  )
}