import React, { useMemo, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const paymentStatusMap = {
    paid: {
        label: "Lunas",
        className: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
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
        className: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
    },
    cancelled: {
        label: "Dibatalkan",
        className: "bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        receipt: (
            <>
                <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" />
                <path d="M9 8h6m-6 4h6m-6 4h3" />
            </>
        ),
        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M3 9h18M16 14h2" />
                <path d="M3 5l2-2h14" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        cancel: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m15 9-6 6M9 9l6 6" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        chevron: <path d="m6 9 6 6 6-6" />,
        eye: (
            <>
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ),
    };

    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`shrink-0 ${className}`}
        >
            {paths[name]}
        </svg>
    );
};

const StatusBadge = ({ map, status }) => {
    const item = map[status] || {
        label: status || "-",
        className: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${item.className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} />
            {item.label}
        </span>
    );
};

const StatCard = ({ title, value, description, icon, tone, valueClass }) => (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
            <Icon name={icon} size={22} />
        </div>

        <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400">{title}</p>
            <p
                className={`mt-1 truncate text-xl font-extrabold ${valueClass || "text-[#19191C]"}`}
            >
                {value}
            </p>
            <p className="mt-0.5 truncate text-xs text-gray-400">
                {description}
            </p>
        </div>
    </div>
);

const inputClass =
    "rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

const thClass =
    "px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500";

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

const paginationLabel = (label) => {
    if (label.includes("&laquo;")) return "‹";
    if (label.includes("&raquo;")) return "›";
    return label;
};

export default function Index({ transactions }) {
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const transactionData = transactions?.data || [];

    const filteredTransactions = useMemo(() => {
        const keyword = search.toLowerCase();

        return transactionData.filter((transaction) => {
            const matchesSearch =
                String(transaction.invoice_number || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(transaction.customer_name || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(transaction.customer_phone || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(transaction.customer?.name || "")
                    .toLowerCase()
                    .includes(keyword);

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

    const hasPagination = transactions?.links && transactions.links.length > 3;

    return (
        <AdminLayout
            title="Manajemen Transaksi"
            subtitle="Kelola dan pantau seluruh transaksi penjualan RALING"
        >
            <Head title="Manajemen Transaksi - Raling" />

            <div className="space-y-6 pb-10">
                {/* Breadcrumb + aksi */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Link
                            href={route("dashboard")}
                            className="transition hover:text-[#842630]"
                        >
                            Dashboard
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-[#842630]">
                            Transaksi
                        </span>
                    </div>

                    <Link
                        href={route("transactions.create")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Transaksi
                    </Link>
                </div>

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Transaksi"
                        value={totalTransactions}
                        description="Jumlah pada halaman ini"
                        icon="receipt"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Pendapatan Lunas"
                        value={formatRupiah(totalRevenue)}
                        description="Dari transaksi lunas pada halaman ini"
                        icon="wallet"
                        tone="bg-emerald-50 text-emerald-600"
                        valueClass="text-emerald-600"
                    />
                    <StatCard
                        title="Belum Dibayar"
                        value={unpaidTransactions}
                        description="Menunggu pembayaran"
                        icon="clock"
                        tone="bg-amber-50 text-amber-600"
                        valueClass="text-amber-600"
                    />
                    <StatCard
                        title="Dibatalkan"
                        value={cancelledTransactions}
                        description="Transaksi yang dibatalkan"
                        icon="cancel"
                        tone="bg-red-50 text-red-600"
                        valueClass="text-red-600"
                    />
                </div>

                {/* Tabel */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-3">
                            <div>
                                <h2 className="font-bold text-[#19191C]">
                                    Semua Transaksi
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Data transaksi yang tercatat di sistem
                                    RALING.
                                </p>
                            </div>

                            <span className="hidden w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630] sm:inline-flex">
                                {filteredTransactions.length} Transaksi
                            </span>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative">
                                <Icon
                                    name="search"
                                    size={16}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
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
                                    className={`${inputClass} w-full cursor-pointer appearance-none bg-none pr-10 sm:min-w-[210px]`}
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
                                <Icon
                                    name="chevron"
                                    size={16}
                                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left">
                            <thead className="bg-[#FAFAFA]">
                                <tr>
                                    <th className={thClass}>No</th>
                                    <th className={thClass}>Invoice</th>
                                    <th className={thClass}>Pelanggan</th>
                                    <th className={thClass}>Tanggal</th>
                                    <th className={`${thClass} text-right`}>
                                        Total
                                    </th>
                                    <th className={thClass}>Pembayaran</th>
                                    <th className={thClass}>Status Pesanan</th>
                                    <th className={`${thClass} text-center`}>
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
                                                className="transition hover:bg-gray-50/60"
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {(transactions?.from || 1) +
                                                        index}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4">
                                                    <Link
                                                        href={route(
                                                            "transactions.show",
                                                            transaction.id,
                                                        )}
                                                        className="text-sm font-bold text-[#842630] hover:underline"
                                                    >
                                                        {
                                                            transaction.invoice_number
                                                        }
                                                    </Link>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-[#19191C]">
                                                        {
                                                            transaction.customer_name
                                                        }
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-gray-400">
                                                        {transaction.customer_phone ||
                                                            "-"}
                                                    </p>
                                                    <span
                                                        className={`mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                            transaction.customer_id
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-gray-100 text-gray-500"
                                                        }`}
                                                    >
                                                        {transaction.customer_id
                                                            ? "Pelanggan Terdaftar"
                                                            : "Pelanggan Umum"}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                    {formatDate(
                                                        transaction.created_at,
                                                    )}
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-bold text-[#19191C]">
                                                    {formatRupiah(
                                                        transaction.total_price,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <StatusBadge
                                                        map={paymentStatusMap}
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
                                                    <div className="flex items-center justify-center">
                                                        <Link
                                                            href={route(
                                                                "transactions.show",
                                                                transaction.id,
                                                            )}
                                                            title="Lihat detail"
                                                            aria-label={`Lihat detail ${transaction.invoice_number}`}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630] transition hover:bg-[#842630]/20"
                                                        >
                                                            <Icon
                                                                name="eye"
                                                                size={17}
                                                            />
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
                                            className="px-6 py-14 text-center"
                                        >
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                                <Icon
                                                    name="receipt"
                                                    size={24}
                                                />
                                            </div>

                                            {transactionData.length === 0 ? (
                                                <>
                                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                                        Belum Ada Transaksi
                                                    </h4>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Silakan tambahkan
                                                        transaksi baru untuk
                                                        mulai mencatat
                                                        penjualan.
                                                    </p>
                                                    <Link
                                                        href={route(
                                                            "transactions.create",
                                                        )}
                                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                                    >
                                                        <Icon
                                                            name="plus"
                                                            size={16}
                                                        />
                                                        Tambah Transaksi
                                                    </Link>
                                                </>
                                            ) : (
                                                <>
                                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                                        Transaksi Tidak
                                                        Ditemukan
                                                    </h4>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Coba gunakan kata kunci
                                                        atau filter lain.
                                                    </p>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer tabel */}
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
                                            if (!link.url) e.preventDefault();
                                        }}
                                        className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-3 text-xs font-semibold transition ${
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
                </section>
            </div>
        </AdminLayout>
    );
}
