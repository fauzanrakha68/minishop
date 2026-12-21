import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { dateTime, rupiah } from '../../lib/format.js'
import { useAdmin } from '../../context/AdminAuthContext.jsx'

function AdminOrderDetailInner() {
  const { id } = useParams()
  const { call } = useAdmin()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    call(`/admin/orders/${id}`)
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
  }, [call, id])

  return (
    <>
      <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm text-white/70 hover:text-accent">
        <ArrowLeft className="h-4 w-4" />
        Semua order
      </Link>

      {error && (
        <div role="alert" className="mt-6 flex items-center gap-2 text-accent">
          <AlertCircle className="h-5 w-5" />
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {!error && !order && <div className="mt-6 h-64 animate-pulse bg-white/10" />}

      {order && (
        <div className="mt-4 border-2 border-ink bg-charcoal p-6 shadow-[8px_8px_0_var(--color-accent)]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm text-white/60">Nomor order</p>
              <h1 className="font-display text-2xl font-extrabold">{order.order_number}</h1>
            </div>
            <div className="text-right text-sm">
              <p className="text-white/60">{dateTime(order.created_at)}</p>
              <p className="mt-1 inline-block bg-accent px-2 py-0.5 text-xs font-bold uppercase">
                {order.status}
              </p>
            </div>
          </div>

          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b border-white/20 text-left text-white/60">
                <th className="py-2 font-medium">Produk</th>
                <th className="py-2 text-right font-medium">Harga</th>
                <th className="py-2 text-right font-medium">Jumlah</th>
                <th className="py-2 text-right font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.product_id} className="border-b border-white/10">
                  <td className="py-2 pr-2">{item.product_name}</td>
                  <td className="py-2 text-right">{rupiah(item.price)}</td>
                  <td className="py-2 text-right">{item.quantity}</td>
                  <td className="py-2 text-right">{rupiah(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-3 text-right font-bold">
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
        </div>
      )}
    </>
  )
}
export default function AdminOrderDetailPage() {
  const { id } = useParams()
  return <AdminOrderDetailInner key={id} />
}