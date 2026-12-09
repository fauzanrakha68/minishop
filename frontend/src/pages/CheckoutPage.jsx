import { useRef, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { ApiError, request } from '../lib/api.js'
import { useCart } from '../context/CartContext.jsx'
import { rupiah } from '../lib/format.js'

const inputClass =
  'w-full bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-2 focus:outline-accent'

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-accent">{error}</span>}
    </label>
  )
}

export default function CheckoutPage() {
  const { items, totalPrice, clear } = useCart()
  const navigate = useNavigate()
  const done = useRef(false)
  const [form, setForm] = useState({
    customer_name: '',
    customer_phone: '',
    customer_address: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  if (items.length === 0 && !done.current) {
    return <Navigate to="/cart" replace />
  }

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    setSubmitting(true)
    setError('')
    setFieldErrors({})

    try {
      const res = await request('/checkout', {
        method: 'POST',
        body: {
          ...form,
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        },
      })

      done.current = true
      navigate(`/order/${res.data.order_number}`, { replace: true })
      clear()
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        setFieldErrors(err.errors || {})
      } else {
        setError('Tidak dapat terhubung ke server. Coba lagi.')
      }
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12">
        <h1 className="sticker-title text-5xl md:text-7xl">Checkout</h1>
      </section>

      <section className="zine-section min-h-96">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 lg:grid-cols-[1fr_22rem]">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 border-2 border-ink bg-charcoal p-5 shadow-[5px_5px_0_var(--color-ink)]"
          >
            <h2 className="font-display text-xl font-extrabold">Data pembeli</h2>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-accent bg-accent/10 p-3 text-sm"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div>
                  <p>{error}</p>
                  <Link to="/cart" className="mt-1 inline-block text-accent underline">
                    Periksa keranjang
                  </Link>
                </div>
              </div>
            )}

            <Field label="Nama lengkap" error={fieldErrors.customer_name?.[0]}>
              <input
                type="text"
                required
                maxLength={100}
                value={form.customer_name}
                onChange={update('customer_name')}
                className={inputClass}
                placeholder="Nama penerima"
              />
            </Field>

            <Field label="Nomor telepon" error={fieldErrors.customer_phone?.[0]}>
              <input
                type="tel"
                required
                maxLength={20}
                value={form.customer_phone}
                onChange={update('customer_phone')}
                className={inputClass}
                placeholder="08xxxxxxxxxx"
              />
            </Field>

            <Field label="Alamat pengiriman" error={fieldErrors.customer_address?.[0]}>
              <textarea
                required
                rows={4}
                maxLength={500}
                value={form.customer_address}
                onChange={update('customer_address')}
                className={inputClass}
                placeholder="Alamat lengkap"
              />
            </Field>

            <button type="submit" className="pill-btn w-full" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? 'Memproses...' : 'Buat pesanan'}
            </button>
          </form>

          <aside className="h-fit border-2 border-ink bg-charcoal p-5 shadow-[5px_5px_0_var(--color-ink)]">
            <h2 className="font-display text-xl font-extrabold">Pesanan kamu</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {items.map((item) => (
                <li key={item.product_id} className="flex justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block truncate">{item.name}</span>
                    <span className="text-xs text-white/60">
                      {item.quantity} x {rupiah(item.price)}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold">
                    {rupiah(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-base font-bold">
              <span>Total</span>
              <span>{rupiah(totalPrice)}</span>
            </div>
            <p className="mt-3 text-xs text-white/60">
              Harga akhir dihitung ulang oleh server saat pesanan dibuat.
            </p>
          </aside>
        </div>
      </section>
    </>
  )
}