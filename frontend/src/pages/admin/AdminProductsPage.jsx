import { AlertCircle, CheckCircle2, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { ApiError, request } from "../../lib/api.js";
import { rupiah } from "../../lib/format.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { useAdmin } from "../../context/AdminAuthContext.jsx";
import Pagination from "../../components/Pagination.jsx";
import ProductFormModal from '../../components/admin/ProductFormModal.jsx'
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx'

export default function AdminProductsPage() {
    const { call } = useAdmin();
    const [categories, setCategories] = useState([]);
    const [searchInput, setSearchInput] = useState("");
    const search = useDebounce(searchInput, 400);
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const requestKey = `${page}|${search}|${reloadKey}`;
    const [raw, setState] = useState({
        key: null,
        status: "loading",
        products: [],
        meta: null,
        error: "",
    });
    const state =
        raw.key === requestKey ? raw : { ...raw, status: "loading", error: "" };
    const [editing, setEditing] = useState(null); // null | 'new' | product
    const [deletingId, setDeletingId] = useState(null);
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState('')
    const [deleteTarget, setDeleteTarget] = useState(null)

    useEffect(() => {
      if (!notice) return
      const timer = setTimeout(() => setNotice(''), 4000)
      return () => clearTimeout(timer)
    }, [notice])

    useEffect(() => {
        request("/categories")
            .then((res) => setCategories(res.data))
            .catch(() => {});
    }, []);

    useEffect(() => {
        let cancelled = false;

        const params = new URLSearchParams({ page });
        if (search.trim()) params.set("search", search.trim());

        call(`/admin/products?${params}`)
            .then((res) => {
                if (!cancelled)
                    setState({
                        key: requestKey,
                        status: "ready",
                        products: res.data,
                        meta: res.meta,
                        error: "",
                    });
            })
            .catch((err) => {
                if (!cancelled) {
                    setState({
                        key: requestKey,
                        status: "error",
                        products: [],
                        meta: null,
                        error:
                            err instanceof ApiError
                                ? err.message
                                : "Tidak dapat memuat produk.",
                    });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [call, page, search, requestKey]);

    const reload = useCallback(() => setReloadKey((k) => k + 1), []);

    const handleSearch = (e) => {
        setSearchInput(e.target.value);
        setPage(1);
    };

    const handleDelete = async () => {
        const product = deleteTarget
        if (!product) return
        setDeletingId(product.id)
        setActionError("")
        try {
            await call(`/admin/products/${product.id}`, { method: "DELETE" })
            setNotice(`Produk "${product.name}" berhasil dihapus.`)
            setDeleteTarget(null)
            // jika yang dihapus item terakhir di halaman, mundur satu halaman
            if (state.products.length === 1 && page > 1) setPage(page - 1)
            else reload()
        } catch (err) {
            setDeleteTarget(null)
            setActionError(
                err instanceof ApiError ? err.message : "Gagal menghapus produk."
            )
        } finally {
            setDeletingId(null)
        }
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-3xl font-extrabold">Produk</h1>
                <button
                    type="button"
                    className="pill-btn"
                    onClick={() => setEditing("new")}
                    disabled={!categories.length}
                >
                    <Plus className="h-4 w-4" />
                    Tambah produk
                </button>
            </div>

            <div className="relative mt-6 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                <input
                    type="search"
                    value={searchInput}
                    onChange={handleSearch}
                    placeholder="Cari nama produk"
                    aria-label="Cari produk"
                    className="w-full bg-white/10 py-2 pl-9 pr-3 text-sm placeholder:text-white/40 focus:outline-2 focus:outline-accent"
                />
            </div>

            {notice && (
                <div
                role="status"
                className="mt-4 flex items-start gap-2 border border-green-500 bg-green-500/10 p-3 text-sm"
                >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                <p>{notice}</p>
                </div>
            )}

            {actionError && (
                <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 border border-accent bg-accent/10 p-3 text-sm"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <p>{actionError}</p>
                </div>
            )}

            {state.status === "error" && (
                <div
                    role="alert"
                    className="mt-6 flex flex-col items-start gap-3"
                >
                    <p className="text-accent">{state.error}</p>
                    <button type="button" className="pill-btn" onClick={reload}>
                        Coba lagi
                    </button>
                </div>
            )}

            {state.status !== "error" && (
                <div className="mt-6 overflow-x-auto border-2 border-ink bg-charcoal shadow-[5px_5px_0_var(--color-ink)]">
                    <table className="w-full text-sm md:min-w-160">
                        <thead>
                            <tr className="border-b border-white/20 text-left text-white/60">
                                <th className="p-3 font-medium">Produk</th>
                                <th className="hidden p-3 font-medium md:table-cell">Kategori</th>
                                <th className="p-3 text-right font-medium">
                                    Harga
                                </th>
                                <th className="p-3 text-right font-medium">
                                    Stok
                                </th>
                                <th className="p-3 text-right font-medium">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody
                            className={
                                state.status === "loading" ? "opacity-50" : ""
                            }
                        >
                            {state.products.map((p) => (
                                <tr
                                    key={p.id}
                                    className="border-b border-white/10"
                                >
                                    <td className="p-3">
                                        <div className="flex items-center gap-3">
                                            <div className="hidden h-10 w-10 shrink-0 bg-neutral-600 sm:block">
                                                {p.image_url && (
                                                    <img
                                                        src={p.image_url}
                                                        alt=""
                                                        className="h-full w-full object-cover"
                                                    />
                                                )}
                                            </div>
                                            <span className="max-w-28 font-semibold sm:max-w-none sm:truncate">
                                                {p.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="hidden p-3 text-white/70 md:table-cell">
                                        {p.category?.name}
                                    </td>
                                    <td className="p-3 text-right">
                                        {rupiah(p.price)}
                                    </td>
                                    <td
                                        className={`p-3 text-right ${
                                            p.stock === 0
                                                ? "font-bold text-accent"
                                                : ""
                                        }`}
                                    >
                                        {p.stock === 0 ? "Habis" : p.stock}
                                    </td>
                                    <td className="p-3">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                type="button"
                                                aria-label={`Edit ${p.name}`}
                                                className="p-2 hover:text-accent"
                                                onClick={() => setEditing(p)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`Hapus ${p.name}`}
                                                className="p-2 hover:text-accent disabled:opacity-40"
                                                disabled={deletingId === p.id}
                                                onClick={() => setDeleteTarget(p)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {state.status === "ready" &&
                                state.products.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="p-8 text-center text-white/60"
                                        >
                                            Tidak ada produk.
                                        </td>
                                    </tr>
                                )}
                        </tbody>
                    </table>
                </div>
            )}

            {state.meta && (
                <Pagination
                    page={page}
                    lastPage={state.meta.last_page}
                    onChange={setPage}
                />
            )}

            {editing && (
                <ProductFormModal
                    product={editing === "new" ? null : editing}
                    categories={categories}
                    onClose={() => setEditing(null)}
                    onSaved={(mode) => {
                        setEditing(null)
                        setNotice(
                          mode === 'created' ? 'Produk berhasil ditambahkan.' : 'Produk berhasil diperbarui.',
                        )
                        reload()
                      }}
                />
            )}
            {deleteTarget && (
                <ConfirmDialog
                    title="Hapus produk?"
                    message={`"${deleteTarget.name}" akan dihapus dari katalog. Riwayat order yang sudah ada tidak terpengaruh.`}
                    busy={deletingId !== null}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}
        </>
    );
}