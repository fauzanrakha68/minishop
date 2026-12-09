import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { rupiah } from '../lib/format.js'

export default function CartPage() {
  const { items, totalItems, totalPrice, setQuantity, removeItem } = useCart()

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12">
        <h1 className="sticker-title text-5xl md:text-7xl">Keranjang</h1>
      </section>

      <section className="zine-section min-h-96">
        <div className="mx-auto max-w-6xl px-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <ShoppingBag className="h-12 w-12" />
              <p className="font-display text-2xl font-extrabold">Keranjang masih kosong</p>
              <Link to="/" className="pill-btn bg-ink">
                Mulai belanja
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]">
              <ul className="space-y-4">
                {items.map((item) => (
                  <li
                    key={item.product_id}
                    className="flex gap-4 border-2 border-ink bg-charcoal p-3 shadow-[5px_5px_0_var(--color-ink)]"
                  >
                    <div className="h-24 w-24 shrink-0 bg-neutral-600">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h2 className="truncate font-semibold">{item.name}</h2>
                          <p className="text-sm text-white/70">{rupiah(item.price)}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product_id)}
                          aria-label={`Hapus ${item.name} dari keranjang`}
                          className="p-1 text-white/70 hover:text-accent"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                        <div className="flex items-center gap-2 bg-white/10 px-2 py-1">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            className="p-1 disabled:opacity-40"
                            disabled={item.quantity <= 1}
                            onClick={() => setQuantity(item.product_id, item.quantity - 1)}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            className="p-1 disabled:opacity-40"
                            disabled={item.quantity >= item.stock}
                            onClick={() => setQuantity(item.product_id, item.quantity + 1)}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-bold">{rupiah(item.price * item.quantity)}</p>
                          {item.quantity >= item.stock && (
                            <p className="text-xs text-accent">Maksimal stok tersedia</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <aside className="h-fit border-2 border-ink bg-charcoal p-5 shadow-[5px_5px_0_var(--color-ink)]">
                <h2 className="font-display text-xl font-extrabold">Ringkasan</h2>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-white/70">Jumlah barang</dt>
                    <dd>{totalItems}</dd>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold">
                    <dt>Total</dt>
                    <dd>{rupiah(totalPrice)}</dd>
                  </div>
                </dl>
                <Link to="/checkout" className="pill-btn mt-5 w-full">
                  Checkout
                </Link>
                <Link
                  to="/"
                  className="mt-3 block text-center text-sm text-white/70 hover:text-accent"
                >
                  Lanjut belanja
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  )
}