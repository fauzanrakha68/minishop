import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function Pagination({ page, lastPage, onChange }) {
  if (lastPage <= 1) return null

  return (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Halaman">
      <button
        type="button"
        className="pill-btn bg-ink"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        Sebelumnya
      </button>

      <span className="text-sm font-semibold">
        {page} / {lastPage}
      </span>

      <button
        type="button"
        className="pill-btn bg-ink"
        disabled={page >= lastPage}
        onClick={() => onChange(page + 1)}
      >
        Berikutnya
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  )
}