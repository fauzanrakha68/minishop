import { useEffect, useState } from 'react'
import { AlertCircle, Search } from 'lucide-react'
import { ApiError, request } from '../lib/api.js'
import { useDebounce } from '../hooks/useDebounce.js'
import ProductCard from '../components/ProductCard.jsx'
import ProductModal from '../components/ProductModal.jsx'
import Pagination from '../components/Pagination.jsx'

const PER_PAGE = 12

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
        active ? 'bg-accent text-white' : 'bg-white/10 hover:bg-white/20'
      }`}
    >
      {children}
    </button>
  )
}

export default function CatalogPage() {
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const search = useDebounce(searchInput, 400)
  const [page, setPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const requestKey = `${search}|${category}|${page}|${reloadKey}`
  const [raw, setState] = useState({ key: null, status: 'loading', products: [], meta: null, error: '' })
  const state = raw.key === requestKey ? raw : { ...raw, status: 'loading', error: '' }

  useEffect(() => {
    request('/categories')
      .then((res) => setCategories(res.data))
      .catch(() => {
        // filter kategori tidak muncul, katalog tetap bisa dipakai
      })
  }, [])

  useEffect(() => {
    let cancelled = false

    const params = new URLSearchParams({ page, per_page: PER_PAGE })
    if (search.trim()) params.set('search', search.trim())
    if (category) params.set('category', category)

    request(`/products?${params}`)
      .then((res) => {
        if (!cancelled) {
          setState({ key: requestKey, status: 'ready', products: res.data, meta: res.meta, error: '' })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setState({
            key: requestKey,
            status: 'error',
            products: [],
            meta: null,
            error:
              err instanceof ApiError ? err.message : 'Tidak dapat terhubung ke server.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [search, category, page, requestKey])

  const handleSearch = (value) => {
    setSearchInput(value)
    setPage(1)
  }

  const handleCategory = (slug) => {
    setCategory(slug)
    setPage(1)
  }

  const handlePage = (next) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const { status, products, meta, error } = state

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-12">
        <h1 className="sticker-title text-5xl md:text-7xl">Produk</h1>

        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            <FilterPill active={category === ''} onClick={() => handleCategory('')}>
              Semua
            </FilterPill>
            {categories.map((c) => (
              <FilterPill
                key={c.id}
                active={category === c.slug}
                onClick={() => handleCategory(c.slug)}
              >
                {c.name}
              </FilterPill>
            ))}
          </div>

          <label className="relative block md:w-72">
            <span className="sr-only">Cari produk</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Cari nama produk"
              className="w-full rounded-full bg-white/10 py-2 pl-9 pr-4 text-sm placeholder:text-white/50 focus:outline-2 focus:outline-accent"
            />
          </label>
        </div>
      </section>

      <section className="zine-section min-h-96">
        <div className="mx-auto max-w-6xl px-4">
          {status === 'loading' && (
            <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-square bg-black/20" />
                  <div className="mt-2 h-4 w-3/4 bg-black/20" />
                  <div className="mt-2 h-4 w-1/3 bg-black/20" />
                </div>
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <AlertCircle className="h-10 w-10" />
              <p className="font-semibold">{error}</p>
              <button
                type="button"
                className="pill-btn bg-ink"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Coba lagi
              </button>
            </div>
          )}

          {status === 'ready' && products.length === 0 && (
            <div className="py-16 text-center">
              <p className="font-display text-2xl font-extrabold">Produk tidak ditemukan</p>
              <p className="mt-2 text-sm">Coba kata kunci atau kategori lain.</p>
            </div>
          )}

          {status === 'ready' && products.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} onOpen={setSelectedId} />
                ))}
              </div>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={handlePage} />
            </>
          )}
        </div>
      </section>

      {selectedId && (
        <ProductModal productId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </>
  )
}