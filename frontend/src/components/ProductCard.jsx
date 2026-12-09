import { ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { rupiah } from '../lib/format.js'

export default function ProductCard({ product, onOpen }) {
  const { items, addItem } = useCart()

  const inCart = items.find((i) => i.product_id === product.id)?.quantity ?? 0
  const soldOut = product.stock < 1
  const maxed = inCart >= product.stock

  return (
    <article className="flex flex-col border-2 border-ink bg-charcoal shadow-[5px_5px_0_var(--color-ink)] transition-transform hover:-translate-y-1">
      <button
        type="button"
        onClick={() => onOpen(product.id)}
        className="block text-left"
      >
        <div className="relative aspect-square overflow-hidden bg-neutral-600">
          {product.image_url && (
            <img
              src={product.image_url}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
            />
          )}
          {soldOut && (
            <span className="absolute left-2 top-2 bg-accent px-2 py-1 text-xs font-bold uppercase">
              Habis
            </span>
          )}
        </div>
  
        <div className="px-3 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-accent">
            {product.category?.name}
          </p>
          <h3 className="mt-1 line-clamp-1 font-semibold">{product.name}</h3>
          <p className="mt-1 line-clamp-2 text-xs text-white/70">{product.description}</p>
        </div>
      </button>
  
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 px-3 pb-3 pt-2">
        <span className="block font-bold">{rupiah(product.price)}</span>
        <span className="text-xs text-white/70">
            {soldOut ? 'Stok habis' : `Stok ${product.stock}`}
        </span>
        <button
          type="button"
          className="pill-btn px-3 py-1.5 hover:bg-white hover:text-ink"
          disabled={soldOut || maxed}
          onClick={() => addItem(product, 1)}
          aria-label={`Tambah ${product.name} ke keranjang`}
        >
          <ShoppingCart className="h-4 w-4" />
        </button>
      </div>
    </article>
  )
}