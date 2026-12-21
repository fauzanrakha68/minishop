import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { ApiError, request } from '../lib/api.js'
import { rupiah } from '../lib/format.js'

function OrderSuccessInner() {
  const { orderNumber } = useParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    request(`/orders/${orderNumber}`)
      .then((res) => !cancelled && setOrder(res.data))
      .catch((err) => {
        if (cancelled) return
        setError(
          err instanceof ApiError && err.status === 404
            ? 'Order tidak ditemukan.'
            : 'Tidak dapat memuat order. Coba lagi.',
        )
      })

    return () => {
      cancelled = true
    }
  }, [orderNumber])

  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      {error && (
        <div className="flex flex-col items-center gap-4 py-16 text-center">
          <AlertCircle className="h-10 w-10 text-accent" />
          <p className="font-semibold">{error}</p>
          <Link to="/" className="pill-btn">
            Kembali ke katalog
          </Link>
        </div>
      )}

      {!error && !order && <div className="h-64 animate-pulse bg-white/10" />}

      {order && (
        <div className="border-2 border-ink bg-charcoal p-6 shadow-[8px_8px_0_var(--color-accent)]">
          <div className="flex flex-col items-center text-center">
            <CheckCircle2 className="h-14 w-14 text-accent" />
            <h1 className="sticker-title mt-4 text-4xl md:text-5xl">Order berhasil</h1>
            <p className="mt-4 text-sm text-white/70">Nomor order</p>
            <p className="font-display text-xl font-extrabold tracking-wide">
              {order.order_number}
            </p>
          </div>

          <table className="mt-8 w-full text-sm">
            <thead>
              <tr className="border-b border-white/20 text-left text-white/60">
                <th className="py-2 font-medium">Produk</th>
                <th className="py-2 text-right font-medium">Jumlah</th>
                <th className="py-2 text-right font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.product_id} className="border-b border-white/10">
                  <td className="py-2 pr-2">
                    {item.product_name}
                    <span className="block text-xs text-white/60">{rupiah(item.price)}</span>
                  </td>
                  <td className="py-2 text-right">{item.quantity}</td>
                  <td className="py-2 text-right">{rupiah(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={2} className="pt-3 text-right font-bold">
                  Total
                </td>
                <td className="pt-3 text-right text-base font-bold">{rupiah(order.total)}</td>
              </tr>
            </tfoot>
          </table>

          <dl className="mt-6 space-y-1 border-t border-white/20 pt-4 text-sm">
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/60">Nama</dt>
              <dd>{order.customer_name}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/60">Telepon</dt>
              <dd>{order.customer_phone}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-white/60">Alamat</dt>
              <dd>{order.customer_address}</dd>
            </div>
          </dl>

          <div className="mt-8 text-center">
            <Link to="/" className="pill-btn">
              Belanja lagi
            </Link>
          </div>
        </div>
      )}
    </section>
  )
}
export default function OrderSuccessPage() {
  const { orderNumber } = useParams()
  return <OrderSuccessInner key={orderNumber} />
}