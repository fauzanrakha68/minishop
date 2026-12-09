import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, Loader2 } from 'lucide-react'
import { ApiError } from '../../lib/api.js'
import { useAdmin } from '../../context/AdminAuthContext.jsx'

const inputClass =
  'w-full bg-white/10 px-3 py-2 text-sm placeholder:text-white/40 focus:outline-2 focus:outline-accent'

export default function AdminLoginPage() {
  const { isAuthed, login } = useAdmin()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (isAuthed) return <Navigate to={location.state?.from || '/admin/products'} replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError('')
    try {
      await login(email, password)
      navigate(location.state?.from || '/admin/products', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.errors?.email?.[0] || err.message)
      } else {
        setError('Tidak dapat terhubung ke server. Coba lagi.')
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 border-2 border-ink bg-charcoal p-6 shadow-[8px_8px_0_var(--color-accent)]"
      >
        <h1 className="sticker-title text-4xl">Admin</h1>

        {error && (
          <div role="alert" className="flex items-start gap-2 border border-accent bg-accent/10 p-3 text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <p>{error}</p>
          </div>
        )}

        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Email</span>
          <input
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-semibold">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </label>

        <button type="submit" className="pill-btn w-full" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </div>
  )
}