import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const paymentLabels = {
    cash: "Tunai",
    transfer: "Transfer Bank",
    qris: "QRIS",
};

const paymentStatusMap = {
    paid: {
        label: "Lunas",
        pill: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
    },
    unpaid: {
        label: "Belum Dibayar",
        pill: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    cancelled: {
        label: "Dibatalkan",
        pill: "bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

const orderStatusMap = {
    pending: {
        label: "Menunggu",
        pill: "bg-amber-50 text-amber-700",
        dot: "bg-amber-500",
    },
    processing: {
        label: "Diproses",
        pill: "bg-blue-50 text-blue-700",
        dot: "bg-blue-500",
    },
    completed: {
        label: "Selesai",
        pill: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
    },
    cancelled: {
        label: "Dibatalkan",
        pill: "bg-red-50 text-red-700",
        dot: "bg-red-500",
    },
};

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${status.pill}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
            {status.label}
        </span>
    );
}

function Icon({ name, className = "h-5 w-5" }) {
    const common = {
        className,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
    };

    switch (name) {
        case "user":
            return (
                <svg {...common}>
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
            );
        case "wallet":
            return (
                <svg {...common}>
                    <path d="M4 7a2 2 0 0 1 2-2h12v4" />
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M16 13.5h2" />
                </svg>
            );
        case "flow":
            return (
                <svg {...common}>
                    <circle cx="6" cy="6" r="2.5" />
                    <circle cx="18" cy="18" r="2.5" />
                    <path d="M8.5 6H14a4 4 0 0 1 4 4v5.5" />
                </svg>
            );
        case "bowl":
            return (
                <svg {...common}>
                    <path d="M3 11h18a9 9 0 0 1-18 0Z" />
                    <path d="M8 21h8" />
                    <path d="M8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3M16 7c0-1.5 1-1.5 1-3" />
                </svg>
            );
        case "note":
            return (
                <svg {...common}>
                    <path d="M6 3h9l4 4v14H6z" />
                    <path d="M14 3v5h5M9 13h7M9 17h5" />
                </svg>
            );
        case "print":
            return (
                <svg {...common}>
                    <path d="M7 9V3h10v6" />
                    <rect x="4" y="9" width="16" height="8" rx="2" />
                    <path d="M7 14h10v7H7z" />
                </svg>
            );
        case "back":
            return (
                <svg {...common}>
                    <path d="m15 18-6-6 6-6" />
                </svg>
            );
        default:
            return null;
    }
}

function SectionHeader({ icon, title, desc, tone = "maroon" }) {
    const tones = {
        maroon: "bg-[#842630]/10 text-[#842630]",
        green: "bg-emerald-50 text-emerald-600",
        blue: "bg-blue-50 text-blue-600",
    };

    return (
        <div className="mb-5 flex items-center gap-3">
            <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
            >
                <Icon name={icon} />
            </div>
            <div>
                <h2 className="font-bold text-[#19191C]">{title}</h2>
                <p className="mt-0.5 text-xs text-gray-400">{desc}</p>
            </div>
        </div>
    );
}

function InfoRow({ label, children }) {
    return (
        <div className="flex items-start justify-between gap-4 text-sm">
            <span className="text-gray-400">{label}</span>
            <span className="text-right font-semibold text-[#19191C]">
                {children}
            </span>
        </div>
    );
}

export default function Show({ transaction }) {
    const formatRupiah = (value) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(value || 0);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const payment = paymentStatusMap[transaction.payment_status] || {
        label: transaction.payment_status,
        pill: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    const order = orderStatusMap[transaction.order_status] || {
        label: transaction.order_status,
        pill: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    const details = transaction.details || [];

    const totalItems = details.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
    );

    const updatePayment = () => {
        if (window.confirm("Tandai pembayaran transaksi ini sebagai lunas?")) {
            router.patch(
                route("transactions.update-payment", transaction.id),
                {},
                { preserveScroll: true },
            );
        }
    };

    const updateOrderStatus = (status, message) => {
        if (window.confirm(message)) {
            router.patch(
                route("transactions.update-status", transaction.id),
                { order_status: status },
                { preserveScroll: true },
            );
        }
    };

    const isCancelled = transaction.order_status === "cancelled";
    const isCompleted = transaction.order_status === "completed";

    return (
        <AdminLayout
            title="Detail Transaksi"
            subtitle="Informasi lengkap pesanan pelanggan RALING"
        >
            <Head title={`Detail ${transaction.invoice_number}`} />

            <div className="space-y-6 pb-10">
                {/* Breadcrumb + aksi */}
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Link
                            href={route("dashboard")}
                            className="transition hover:text-[#842630]"
                        >
                            Dashboard
                        </Link>
                        <span>/</span>
                        <Link
                            href={route("transactions.index")}
                            className="transition hover:text-[#842630]"
                        >
                            Transaksi
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-[#842630]">
                            Detail
                        </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <Link
                            href={route("transactions.index")}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            <Icon name="back" className="h-4 w-4" />
                            Kembali
                        </Link>

                        <Link
                            href={route("transactions.invoice", transaction.id)}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <Icon name="print" className="h-4 w-4" />
                            Cetak Invoice
                        </Link>
                    </div>
                </div>

                {/* Banner invoice */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="bg-[#842630] p-6 text-white md:p-7">
                        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                                    Invoice Transaksi
                                </p>
                                <h2 className="mt-2 text-xl font-extrabold md:text-2xl">
                                    {transaction.invoice_number}
                                </h2>
                                <p className="mt-1.5 text-sm text-white/70">
                                    Dibuat pada{" "}
                                    {formatDate(transaction.created_at)}
                                </p>
                            </div>

                            <div className="md:text-right">
                                <p className="text-xs font-semibold uppercase tracking-widest text-white/70">
                                    Total Pembayaran
                                </p>
                                <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">
                                    {formatRupiah(transaction.total_price)}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 md:p-6">
                        <div>
                            <p className="mb-2 text-xs text-gray-400">
                                Status Pembayaran
                            </p>
                            <StatusBadge status={payment} />
                        </div>
                        <div>
                            <p className="mb-2 text-xs text-gray-400">
                                Status Pesanan
                            </p>
                            <StatusBadge status={order} />
                        </div>
                    </div>
                </section>

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                    {/* Kolom kiri */}
                    <div className="space-y-6 xl:col-span-2">
                        {/* Produk */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="p-5 pb-0 md:p-6 md:pb-0">
                                <SectionHeader
                                    icon="bowl"
                                    title="Produk yang Dipesan"
                                    desc={`${totalItems} item dari ${details.length} jenis produk.`}
                                />
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[560px] text-left">
                                    <thead className="bg-[#FAFAFA]">
                                        <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                            <th className="px-6 py-3.5">
                                                Produk
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Jumlah
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Harga
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {details.length > 0 ? (
                                            details.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className="transition hover:bg-gray-50/60"
                                                >
                                                    <td className="px-6 py-4 text-sm font-bold text-[#19191C]">
                                                        {item.product?.name ||
                                                            "Produk tidak tersedia"}
                                                    </td>
                                                    <td className="px-6 py-4 text-center text-sm text-gray-600">
                                                        {item.quantity}
                                                    </td>
                                                    <td className="px-6 py-4 text-right text-sm text-gray-600">
                                                        {formatRupiah(
                                                            item.price,
                                                        )}
                                                    </td>
                                                    <td className="px-6 py-4 text-right text-sm font-bold text-[#19191C]">
                                                        {formatRupiah(
                                                            item.subtotal,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="4"
                                                    className="px-6 py-12 text-center text-sm text-gray-400"
                                                >
                                                    Belum ada detail produk.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t border-gray-100 p-5 md:p-6">
                                <div className="ml-auto max-w-sm space-y-3">
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Total Jenis Produk</span>
                                        <span className="font-semibold text-[#19191C]">
                                            {details.length}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-sm text-gray-500">
                                        <span>Total Item</span>
                                        <span className="font-semibold text-[#19191C]">
                                            {totalItems}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-4">
                                        <span className="font-bold text-[#19191C]">
                                            Total Pembayaran
                                        </span>
                                        <span className="text-xl font-extrabold text-[#842630]">
                                            {formatRupiah(
                                                transaction.total_price,
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Catatan */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                            <SectionHeader
                                icon="note"
                                title="Catatan Pesanan"
                                desc="Catatan tambahan dari pelanggan."
                            />
                            <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">
                                {transaction.notes ||
                                    "Tidak ada catatan untuk transaksi ini."}
                            </p>
                        </section>
                    </div>

                    {/* Kolom kanan */}
                    <div className="space-y-6">
                        {/* Pengelolaan status */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                            <SectionHeader
                                icon="flow"
                                tone="blue"
                                title="Pengelolaan Status"
                                desc="Perbarui pembayaran dan pesanan."
                            />

                            {/* Pembayaran */}
                            <div className="border-b border-gray-100 pb-5">
                                <p className="text-sm font-bold text-[#19191C]">
                                    Status Pembayaran
                                </p>
                                <p className="mt-1 text-xs text-gray-400">
                                    {transaction.payment_status === "paid"
                                        ? "Pembayaran sudah lunas."
                                        : transaction.payment_status ===
                                            "cancelled"
                                          ? "Pembayaran dibatalkan."
                                          : "Pembayaran belum diterima."}
                                </p>

                                {transaction.payment_status === "unpaid" &&
                                    !isCancelled && (
                                        <button
                                            type="button"
                                            onClick={updatePayment}
                                            className="mt-3 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                                        >
                                            Tandai Lunas
                                        </button>
                                    )}
                            </div>

                            {/* Pesanan */}
                            <div className="pt-5">
                                <p className="text-sm font-bold text-[#19191C]">
                                    Status Pesanan
                                </p>
                                <p className="mb-3 mt-1 text-xs text-gray-400">
                                    Pilih status sesuai perkembangan pesanan.
                                </p>

                                {isCancelled ? (
                                    <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                                        Transaksi ini telah dibatalkan.
                                    </p>
                                ) : isCompleted ? (
                                    <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-600">
                                        Pesanan telah selesai.
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {transaction.order_status ===
                                            "pending" && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    updateOrderStatus(
                                                        "processing",
                                                        "Mulai proses pesanan ini?",
                                                    )
                                                }
                                                className="w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                                            >
                                                Mulai Diproses
                                            </button>
                                        )}

                                        {transaction.order_status ===
                                            "processing" && (
                                            <button
                                                type="button"
                                                disabled={
                                                    transaction.payment_status !==
                                                    "paid"
                                                }
                                                onClick={() =>
                                                    updateOrderStatus(
                                                        "completed",
                                                        "Tandai pesanan ini sebagai selesai?",
                                                    )
                                                }
                                                className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                                            >
                                                Selesaikan Pesanan
                                            </button>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateOrderStatus(
                                                    "cancelled",
                                                    "Batalkan transaksi ini? Stok produk akan dikembalikan.",
                                                )
                                            }
                                            className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                                        >
                                            Batalkan Transaksi
                                        </button>
                                    </div>
                                )}

                                {transaction.order_status === "processing" &&
                                    transaction.payment_status !== "paid" && (
                                        <p className="mt-3 text-xs text-amber-600">
                                            Pembayaran harus lunas sebelum
                                            pesanan dapat diselesaikan.
                                        </p>
                                    )}
                            </div>
                        </section>

                        {/* Pelanggan */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                            <SectionHeader
                                icon="user"
                                title="Informasi Pelanggan"
                                desc="Data pemesan transaksi."
                            />

                            <div className="mb-4">
                                {transaction.customer_id ? (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                        Pelanggan Terdaftar
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600">
                                        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
                                        Pelanggan Umum
                                    </span>
                                )}
                            </div>

                            <div className="space-y-3">
                                <InfoRow label="Nama">
                                    {transaction.customer_name ||
                                        transaction.customer?.name ||
                                        "-"}
                                </InfoRow>
                                <InfoRow label="Telepon">
                                    {transaction.customer_phone ||
                                        transaction.customer?.phone ||
                                        "-"}
                                </InfoRow>
                                {transaction.customer_id && (
                                    <InfoRow label="ID Pelanggan">
                                        #{transaction.customer_id}
                                    </InfoRow>
                                )}
                            </div>

                            {transaction.customer_id && (
                                <p className="mt-4 rounded-xl bg-emerald-50/70 px-3.5 py-3 text-xs leading-relaxed text-emerald-700">
                                    Transaksi ini terhubung dengan data
                                    pelanggan yang tersimpan di sistem RALING.
                                </p>
                            )}
                        </section>

                        {/* Pembayaran */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                            <SectionHeader
                                icon="wallet"
                                tone="green"
                                title="Informasi Pembayaran"
                                desc="Rincian metode pembayaran."
                            />
                            <div className="space-y-3">
                                <InfoRow label="Metode">
                                    {paymentLabels[
                                        transaction.payment_method
                                    ] || transaction.payment_method}
                                </InfoRow>
                                <InfoRow label="Status">
                                    <StatusBadge status={payment} />
                                </InfoRow>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
