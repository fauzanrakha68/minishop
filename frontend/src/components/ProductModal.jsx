import { useEffect, useState } from 'react'
import { Minus, Plus, ShoppingCart, X } from 'lucide-react'
import { ApiError, request } from '../lib/api.js'
import { useCart } from '../context/CartContext.jsx'
import { rupiah } from '../lib/format.js'

function ProductModalInner({ productId, onClose }) {
  const { items, addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [error, setError] = useState('')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    let cancelled = false

    request(`/products/${productId}`)
      .then((res) => !cancelled && setProduct(res.data))
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof ApiError && err.status === 404
            ? 'Produk tidak ditemukan atau sudah tidak dijual.'
            : 'Tidak dapat memuat produk. Coba lagi.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [productId])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const inCart = product
    ? (items.find((i) => i.product_id === product.id)?.quantity ?? 0)
    : 0
  const available = product ? Math.max(product.stock - inCart, 0) : 0

  const handleAdd = () => {
    addItem(product, qty)
    setQty(1)
    setAdded(true)
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Detail produk"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto bg-charcoal shadow-[8px_8px_0_var(--color-accent)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 z-10 rounded-full bg-ink p-2 hover:bg-black"
        >
          <X className="h-5 w-5" />
        </button>

        {error && <p className="p-10 text-center">{error}</p>}

        {!error && !product && (
          <div className="grid animate-pulse gap-6 p-6 md:grid-cols-2">
            <div className="aspect-square bg-white/10" />
            <div className="space-y-3">
              <div className="h-6 w-3/4 bg-white/10" />
              <div className="h-4 w-1/3 bg-white/10" />
              <div className="h-20 bg-white/10" />
            </div>
          </div>
        )}

        {product && (
          <div className="grid md:grid-cols-2">
            <div className="aspect-video bg-neutral-600 md:aspect-square">
              {product.image_url && (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div className="flex flex-col p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                {product.category?.name}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold">{product.name}</h2>
              <p className="mt-2 text-2xl font-bold">{rupiah(product.price)}</p>
              <p className="mt-4 text-sm leading-relaxed text-white/80">
                {product.description || 'Belum ada deskripsi.'}
              </p>

              <p className="mt-4 text-sm text-white/70">
                {product.stock < 1 ? 'Stok habis' : `Stok tersedia: ${product.stock}`}
              </p>

              <div className="mt-auto pt-6">
                {available > 0 ? (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white/10 px-2 py-1">
                      <button
                        type="button"
                        aria-label="Kurangi jumlah"
                        className="p-1 disabled:opacity-40"
                        disabled={qty <= 1}
                        onClick={() => setQty((q) => q - 1)}
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                      <button
                        type="button"
                        aria-label="Tambah jumlah"
                        className="p-1 disabled:opacity-40"
                        disabled={qty >= available}
                        onClick={() => setQty((q) => q + 1)}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button type="button" className="pill-btn flex-1" onClick={handleAdd}>
                      <ShoppingCart className="h-4 w-4" />
                      Tambah ke keranjang
                    </button>
                  </div>
                ) : (
                  <p className="text-sm font-semibold text-accent">
                    {product.stock < 1
                      ? 'Produk ini sedang habis.'
                      : 'Jumlah di keranjang sudah mencapai stok.'}
                  </p>
                )}

                {added && (
                  <p className="mt-3 text-sm text-white/80" role="status">
                    Ditambahkan ke keranjang.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
export default function ProductModal(props) {
  return <ProductModalInner key={props.productId} {...props} />
}