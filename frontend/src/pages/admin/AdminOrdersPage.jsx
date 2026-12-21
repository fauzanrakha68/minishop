import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "../../lib/api.js";
import { dateTime, rupiah } from "../../lib/format.js";
import { useAdmin } from "../../context/AdminAuthContext.jsx";
import Pagination from "../../components/Pagination.jsx";

export default function AdminOrdersPage() {
    const { call } = useAdmin();
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const requestKey = `${page}|${reloadKey}`;
    const [raw, setState] = useState({
        key: null,
        status: "loading",
        orders: [],
        meta: null,
        error: "",
    });
    const state =
        raw.key === requestKey ? raw : { ...raw, status: "loading", error: "" };

    useEffect(() => {
        let cancelled = false;

        call(`/admin/orders?page=${page}`)
            .then((res) => {
                if (!cancelled)
                    setState({
                        key: requestKey,
                        status: "ready",
                        orders: res.data,
                        meta: res.meta,
                        error: "",
                    });
            })
            .catch((err) => {
                if (!cancelled) {
                    setState({
                        key: requestKey,
                        status: "error",
                        orders: [],
                        meta: null,
                        error:
                            err instanceof ApiError
                                ? err.message
                                : "Tidak dapat memuat order.",
                    });
                }
            });

        return () => {
            cancelled = true;
        };
    }, [call, page, requestKey]);

    return (
        <>
            <h1 className="font-display text-3xl font-extrabold">Order</h1>

            {state.status === "error" && (
                <div
                    role="alert"
                    className="mt-6 flex flex-col items-start gap-3"
                >
                    <p className="text-accent">{state.error}</p>
                    <button
                        type="button"
                        className="pill-btn"
                        onClick={() => setReloadKey((k) => k + 1)}
                    >
                        Coba lagi
                    </button>
                </div>
            )}

            {state.status !== "error" && (
                <div className="mt-6 overflow-x-auto border-2 border-ink bg-charcoal shadow-[5px_5px_0_var(--color-ink)]">
                    <table className="w-full text-sm md:min-w-160">
                        <thead>
                            <tr className="border-b border-white/20 text-left text-white/60">
                                <th className="p-3 font-medium">Nomor order</th>
                                <th className="p-3 font-medium">Pembeli</th>
                                <th className="hidden p-3 font-medium md:table-cell">Tanggal</th>
                                <th className="hidden p-3 text-right font-medium md:table-cell">Item</th>
                                <th className="p-3 text-right font-medium">
                                    Total
                                </th>
                            </tr>
                        </thead>
                        <tbody
                            className={
                                state.status === "loading" ? "opacity-50" : ""
                            }
                        >
                            {state.orders.map((o) => (
                                <tr
                                    key={o.id}
                                    className="border-b border-white/10 hover:bg-white/5"
                                >
                                    <td className="p-3">
                                        <Link
                                            to={`/admin/orders/${o.id}`}
                                            className="font-semibold text-accent underline"
                                        >
                                            {o.order_number}
                                        </Link>
                                    </td>
                                    <td className="p-3">{o.customer_name}</td>
                                    <td className="hidden p-3 text-white/70 md:table-cell">
                                        {dateTime(o.created_at)}
                                    </td>
                                    <td className="hidden p-3 text-right md:table-cell">
                                        {o.items?.reduce(
                                            (sum, i) => sum + i.quantity,
                                            0
                                        )}
                                    </td>
                                    <td className="p-3 text-right font-semibold">
                                        {rupiah(o.total)}
                                    </td>
                                </tr>
                            ))}
                            {state.status === "ready" &&
                                state.orders.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="p-8 text-center text-white/60"
                                        >
                                            Belum ada order.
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
        </>
    );
}