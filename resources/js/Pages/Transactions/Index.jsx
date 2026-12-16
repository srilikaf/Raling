import React, { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const paymentStatusMap = {
    paid: {
        label: "Lunas",
        className: "bg-green-50 text-green-700",
        dot: "bg-green-500",
    },
    unpaid: {
        label: "Belum Dibayar",
        className: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    cancelled: {
        label: "Dibatalkan",
        className: "bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

const orderStatusMap = {
    pending: {
        label: "Menunggu",
        className: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    processing: {
        label: "Diproses",
        className: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
    },
    completed: {
        label: "Selesai",
        className: "bg-green-50 text-green-700",
        dot: "bg-green-500",
    },
    cancelled: {
        label: "Dibatalkan",
        className: "bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

const StatusBadge = ({ map, status }) => {
    const item = map[status] || {
        label: status || "-",
        className: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${item.className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
            {item.label}
        </span>
    );
};

export default function Index({ transactions }) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const transactionData = transactions?.data || [];

    const formatRupiah = (value) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(value || 0);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const filteredTransactions = useMemo(() => {
        const keyword = search.toLowerCase();

        return transactionData.filter((transaction) => {
            const matchesSearch =
                transaction.invoice_number?.toLowerCase().includes(keyword) ||
                transaction.customer_name?.toLowerCase().includes(keyword) ||
                transaction.customer_phone?.toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "all" ||
                transaction.payment_status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [transactionData, search, statusFilter]);

    // RINGKASAN (dihitung dari data pada halaman aktif)
    const totalTransactions = transactionData.length;

    const totalRevenue = transactionData
        .filter((item) => item.payment_status === "paid")
        .reduce((total, item) => total + Number(item.total_price || 0), 0);

    const unpaidTransactions = transactionData.filter(
        (item) => item.payment_status === "unpaid",
    ).length;

    const cancelledTransactions = transactionData.filter(
        (item) => item.payment_status === "cancelled",
    ).length;

    const inputClass =
        "rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

    const thClass =
        "px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500";

    const paginationLabel = (label) => {
        if (label.includes("&laquo;")) return "‹";
        if (label.includes("&raquo;")) return "›";
        return label;
    };

    const hasPagination = transactions?.links && transactions.links.length > 3;

    return (
        <>
            <Head title="Manajemen Transaksi - Raling" />

            <AdminLayout
                title="Manajemen Transaksi"
                subtitle="Kelola dan pantau seluruh transaksi penjualan RALING."
            >
                <div className="space-y-7">
                    {/* PAGE HEADER */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-xl font-bold text-[#19191C]">
                                Transaksi Penjualan
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Informasi pesanan pelanggan, pembayaran, dan
                                status pesanan.
                            </p>
                        </div>

                        <Link
                            href={route("transactions.create")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <span className="text-lg">+</span>
                            Tambah Transaksi
                        </Link>
                    </div>

                    {/* SUMMARY */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Total Transaksi
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <h3 className="text-2xl font-bold text-[#19191C]">
                                    {totalTransactions}
                                </h3>

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#842630]/10 text-xl text-[#842630]">
                                    ▤
                                </div>
                            </div>

                            <p className="mt-3 text-[11px] text-gray-400">
                                Jumlah pada halaman ini
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Pendapatan Lunas
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <h3 className="truncate text-2xl font-bold text-green-600">
                                    {formatRupiah(totalRevenue)}
                                </h3>

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-sm font-bold text-green-600">
                                    Rp
                                </div>
                            </div>

                            <p className="mt-3 text-[11px] text-gray-400">
                                Dari transaksi lunas pada halaman ini
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Belum Dibayar
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <h3 className="text-2xl font-bold text-amber-600">
                                    {unpaidTransactions}
                                </h3>

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                                    ◷
                                </div>
                            </div>

                            <p className="mt-3 text-[11px] text-gray-400">
                                Menunggu pembayaran
                            </p>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Dibatalkan
                            </p>

                            <div className="mt-3 flex items-center justify-between gap-3">
                                <h3 className="text-2xl font-bold text-red-600">
                                    {cancelledTransactions}
                                </h3>

                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xl text-red-600">
                                    ×
                                </div>
                            </div>

                            <p className="mt-3 text-[11px] text-gray-400">
                                Transaksi yang dibatalkan
                            </p>
                        </div>
                    </div>

                    {/* TRANSACTION TABLE */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        {/* TABLE HEADER */}
                        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                            <div className="flex items-center gap-3">
                                <div>
                                    <h4 className="font-bold text-[#19191C]">
                                        Semua Transaksi
                                    </h4>

                                    <p className="mt-1 text-xs text-gray-500">
                                        Data transaksi yang tercatat di sistem
                                        RALING.
                                    </p>
                                </div>

                                <span className="hidden w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-semibold text-[#842630] sm:inline-flex">
                                    {filteredTransactions.length} Transaksi
                                </span>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <div className="relative">
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    >
                                        <circle cx="11" cy="11" r="7" />
                                        <path d="m20 20-4-4" />
                                    </svg>

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari invoice atau pelanggan..."
                                        className={`${inputClass} w-full pl-10 sm:w-72`}
                                    />
                                </div>

                                <div className="relative w-full sm:w-auto">
                                    <select
                                        value={statusFilter}
                                        onChange={(e) =>
                                            setStatusFilter(e.target.value)
                                        }
                                        className={`${inputClass} w-full cursor-pointer appearance-none pr-10 sm:min-w-[210px]`}
                                    >
                                        <option value="all">
                                            Semua Pembayaran
                                        </option>
                                        <option value="paid">Lunas</option>
                                        <option value="unpaid">
                                            Belum Dibayar
                                        </option>
                                        <option value="cancelled">
                                            Dibatalkan
                                        </option>
                                    </select>
                                    <svg
                                        className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="m6 9 6 6 6-6" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-[#FAFAFA]">
                                        <th className={thClass}>No</th>
                                        <th className={thClass}>Invoice</th>
                                        <th className={thClass}>Pelanggan</th>
                                        <th className={thClass}>Tanggal</th>
                                        <th className={thClass}>Total</th>
                                        <th className={thClass}>Pembayaran</th>
                                        <th className={thClass}>
                                            Status Pesanan
                                        </th>
                                        <th
                                            className={`${thClass} text-center`}
                                        >
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map(
                                            (transaction, index) => (
                                                <tr
                                                    key={transaction.id}
                                                    className="transition hover:bg-gray-50/80"
                                                >
                                                    <td className="px-6 py-4 text-sm text-gray-500">
                                                        {(transactions?.from ||
                                                            1) + index}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4">
                                                        <p className="text-sm font-bold text-[#842630]">
                                                            {
                                                                transaction.invoice_number
                                                            }
                                                        </p>
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-semibold text-[#19191C]">
                                                            {
                                                                transaction.customer_name
                                                            }
                                                        </p>
                                                        <p className="mt-1 text-xs text-gray-400">
                                                            {transaction.customer_phone ||
                                                                "-"}
                                                        </p>
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                        {formatDate(
                                                            transaction.created_at,
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-[#19191C]">
                                                        {formatRupiah(
                                                            transaction.total_price,
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <StatusBadge
                                                            map={
                                                                paymentStatusMap
                                                            }
                                                            status={
                                                                transaction.payment_status
                                                            }
                                                        />
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <StatusBadge
                                                            map={orderStatusMap}
                                                            status={
                                                                transaction.order_status
                                                            }
                                                        />
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Link
                                                                href={route(
                                                                    "transactions.show",
                                                                    transaction.id,
                                                                )}
                                                                className="rounded-lg bg-[#842630]/10 px-3 py-2 text-xs font-semibold text-[#842630] transition hover:bg-[#842630]/20"
                                                            >
                                                                Detail →
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ),
                                        )
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="px-6 py-16 text-center"
                                            >
                                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-2xl text-gray-400">
                                                    ▤
                                                </div>

                                                {transactionData.length ===
                                                0 ? (
                                                    <>
                                                        <h4 className="mt-4 font-semibold text-[#19191C]">
                                                            Belum Ada Transaksi
                                                        </h4>

                                                        <p className="mt-1 text-sm text-gray-500">
                                                            Silakan tambahkan
                                                            transaksi baru untuk
                                                            mulai mencatat
                                                            penjualan.
                                                        </p>

                                                        <Link
                                                            href={route(
                                                                "transactions.create",
                                                            )}
                                                            className="mt-5 inline-flex rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                                        >
                                                            + Tambah Transaksi
                                                        </Link>
                                                    </>
                                                ) : (
                                                    <>
                                                        <h4 className="mt-4 font-semibold text-[#19191C]">
                                                            Transaksi Tidak
                                                            Ditemukan
                                                        </h4>

                                                        <p className="mt-1 text-sm text-gray-500">
                                                            Coba gunakan kata
                                                            kunci atau filter
                                                            lain.
                                                        </p>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* TABLE FOOTER */}
                        <div className="flex flex-col items-start justify-between gap-3 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-400">
                                {transactions?.total
                                    ? `Menampilkan ${transactions.from || 0}–${transactions.to || 0} dari ${transactions.total} transaksi.`
                                    : `Menampilkan ${filteredTransactions.length} transaksi.`}
                            </p>

                            {hasPagination && (
                                <div className="flex flex-wrap gap-1">
                                    {transactions.links.map((link, index) => (
                                        <Link
                                            key={index}
                                            href={link.url || "#"}
                                            preserveScroll
                                            onClick={(e) => {
                                                if (!link.url)
                                                    e.preventDefault();
                                            }}
                                            className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs font-semibold transition ${
                                                link.active
                                                    ? "bg-[#842630] text-white shadow-sm shadow-[#842630]/20"
                                                    : link.url
                                                      ? "border border-gray-200 bg-white text-gray-600 hover:border-[#842630] hover:text-[#842630]"
                                                      : "cursor-not-allowed bg-gray-50 text-gray-300"
                                            }`}
                                        >
                                            {paginationLabel(link.label)}
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </AdminLayout>
        </>
    );
}
