import { useState } from 'react'
import { AlertCircle, Loader2, X } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { useAdmin } from '../../context/AdminAuthContext.jsx'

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

export default function ProductFormModal({ product, categories, onClose, onSaved }) {
  const { call } = useAdmin()
  const [form, setForm] = useState({
    name: product?.name ?? '',
    category_id: product?.category?.id ?? categories[0]?.id ?? '',
    price: product?.price ?? '',
    stock: product?.stock ?? '',
    image_url: product?.image_url ?? '',
    description: product?.description ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    setFieldErrors({})

    const body = {
      name: form.name.trim(),
      category_id: Number(form.category_id),
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url.trim() || null,
      description: form.description.trim() || null,
    }

    try {
      await call(product ? `/admin/products/${product.id}` : '/admin/products', {
        method: product ? 'PUT' : 'POST',
        body,
      })
      onSaved(product ? 'updated' : 'created')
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
    <div
      className="fixed inset-0 z-30 flex items-start justify-center overflow-y-auto bg-black/70 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !submitting && onClose()}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={product ? 'Edit produk' : 'Tambah produk'}
        className="my-8 w-full max-w-lg space-y-4 border-2 border-ink bg-charcoal p-5 shadow-[8px_8px_0_var(--color-accent)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">
            {product ? 'Edit produk' : 'Tambah produk'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="p-1 hover:text-accent">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 border border-accent bg-accent/10 p-3 text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>{error}</p>
          </div>
        )}

        <Field label="Nama produk" error={fieldErrors.name?.[0]}>
          <input required maxLength={150} value={form.name} onChange={update('name')} className={inputClass} />
        </Field>

        <Field label="Kategori" error={fieldErrors.category_id?.[0]}>
          <select required value={form.category_id} onChange={update('category_id')} className={inputClass}>
            {categories.map((c) => (
              <option key={c.id} value={c.id} className="bg-charcoal">
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Harga (Rp)" error={fieldErrors.price?.[0]}>
            <input
              type="number"
              required
              min={0}
              step={1}
              value={form.price}
              onChange={update('price')}
              className={inputClass}
            />
          </Field>
          <Field label="Stok" error={fieldErrors.stock?.[0]}>
            <input
              type="number"
              required
              min={0}
              step={1}
              value={form.stock}
              onChange={update('stock')}
              className={inputClass}
            />
          </Field>
        </div>

        <Field label="URL gambar" error={fieldErrors.image_url?.[0]}>
          <input
            type="url"
            maxLength={500}
            value={form.image_url}
            onChange={update('image_url')}
            className={inputClass}
            placeholder="https://..."
          />
        </Field>

        <Field label="Deskripsi" error={fieldErrors.description?.[0]}>
          <textarea
            rows={3}
            maxLength={2000}
            value={form.description}
            onChange={update('description')}
            className={inputClass}
          />
        </Field>

        <div className="flex justify-end gap-3">
          <button type="button" className="pill-btn bg-ink" onClick={onClose} disabled={submitting}>
            Batal
          </button>
          <button type="submit" className="pill-btn" disabled={submitting}>
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}