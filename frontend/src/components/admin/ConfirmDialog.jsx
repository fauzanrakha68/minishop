import { useEffect } from 'react'
import { Loader2 } from 'lucide-react'

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Hapus',
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onCancel()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onCancel])

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-sm border-2 border-ink bg-charcoal p-5 shadow-[8px_8px_0_var(--color-accent)]"
      >
        <h2 id="confirm-title" className="font-display text-xl font-extrabold">
          {title}
        </h2>
        <p className="mt-2 text-sm text-white/70">{message}</p>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="pill-btn bg-ink" onClick={onCancel} disabled={busy}>
            Batal
          </button>
          <button type="button" className="pill-btn" onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}