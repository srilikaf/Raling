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

function Label({ children }) {
    return (
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
            {children}
        </p>
    );
}

export default function Invoice({ transaction, settings }) {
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
        label: transaction.payment_status || "-",
        pill: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    const order = orderStatusMap[transaction.order_status] || {
        label: transaction.order_status || "-",
        pill: "bg-gray-100 text-gray-600",
        dot: "bg-gray-400",
    };

    // Detail produk
    const details = transaction.details || [];

    // Informasi pelanggan
    const isRegisteredCustomer = Boolean(transaction.customer_id);

    const customerName =
        transaction.customer_name || transaction.customer?.name || "-";

    const customerPhone =
        transaction.customer_phone || transaction.customer?.phone || "-";

    const totalItems = details.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
    );

    return (
        <AdminLayout
            title="Invoice"
            subtitle="Pratinjau dan cetak invoice transaksi"
        >
            <Head title={`Invoice ${transaction.invoice_number}`} />

            <div className="invoice-root space-y-6 pb-10">
                {/* ACTION BAR */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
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
                            Invoice
                        </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                router.visit(
                                    route("transactions.show", transaction.id),
                                )
                            }
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="m15 18-6-6 6-6" />
                            </svg>
                            Kembali
                        </button>

                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <svg
                                className="h-4 w-4"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M7 9V3h10v6" />
                                <rect
                                    x="4"
                                    y="9"
                                    width="16"
                                    height="8"
                                    rx="2"
                                />
                                <path d="M7 14h10v7H7z" />
                            </svg>
                            Cetak Invoice
                        </button>
                    </div>
                </div>

                {/* INVOICE PAPER */}
                <div className="invoice-paper relative mx-auto max-w-[900px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm print:max-w-none print:rounded-none print:border-0 print:shadow-none">
                    <div className="h-1.5 bg-[#842630]" />

                    {/* HEADER */}
                    <header className="avoid-break relative overflow-hidden border-b border-gray-100 px-6 py-8 md:px-10 md:py-10 print:px-8 print:py-5">
                        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[20px] border-[#842630]/[0.04]" />

                        <div className="relative flex flex-col gap-7 sm:flex-row sm:justify-between print:gap-5">
                            <div>
                                <div className="flex items-center gap-4">
                                    {settings?.logo_url ? (
                                        <img
                                            src={settings.logo_url}
                                            alt={
                                                settings.store_name ||
                                                "Logo Toko"
                                            }
                                            className="h-16 w-16 shrink-0 rounded-xl border border-gray-100 object-contain p-1"
                                        />
                                    ) : (
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#842630]">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70">
                                                <span className="font-serif text-xl text-white">
                                                    日
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <h1 className="text-3xl font-black tracking-[0.12em] text-[#842630] md:text-4xl">
                                            {settings?.store_name || "RALING"}
                                        </h1>

                                        <p className="mt-1 text-[10px] font-bold tracking-[0.25em] text-gray-400">
                                            RAMEN KELILING
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-6 max-w-sm text-sm text-gray-500 print:mt-3">
                                    {settings?.description ||
                                        "Terima kasih telah menjadi bagian dari perjalanan rasa RALING."}
                                </p>
                            </div>

                            <div className="relative z-10 sm:text-right">
                                <Label>Invoice</Label>

                                <div className="mt-3 inline-block rounded-xl border border-gray-100 bg-[#FAFAFA] px-4 py-3 sm:min-w-[220px] sm:text-left print:mt-2">
                                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
                                        Nomor Invoice
                                    </p>

                                    <p className="mt-1 text-sm font-bold text-[#842630]">
                                        {transaction.invoice_number}
                                    </p>
                                </div>

                                <p className="mt-3 text-xs text-gray-500">
                                    {formatDate(transaction.created_at)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 space-y-1 text-xs text-gray-500">
                            {settings?.address && <p>{settings.address}</p>}

                            {settings?.phone && (
                                <p>WhatsApp: {settings.phone}</p>
                            )}

                            {settings?.email && <p>Email: {settings.email}</p>}
                        </div>
                    </header>

                    <div className="px-6 py-7 md:px-10 md:py-9 print:px-8 print:py-5">
                        {/* STATUS */}
                        <div className="avoid-break flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6 print:pb-4">
                            <div>
                                <Label>Status Transaksi</Label>

                                <p className="mt-1.5 text-sm font-bold text-[#19191C]">
                                    Informasi transaksi
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <StatusBadge status={payment} />
                                <StatusBadge status={order} />
                            </div>
                        </div>

                        {/* CUSTOMER + PAYMENT */}
                        <div className="avoid-break grid grid-cols-1 gap-8 py-7 sm:grid-cols-2 md:gap-12 print:gap-8 print:py-4">
                            {/* INFORMASI PELANGGAN */}
                            <section>
                                <div className="mb-5 flex items-center gap-3 print:mb-3">
                                    <div className="h-7 w-1 rounded-full bg-[#842630]" />

                                    <div>
                                        <Label>Pelanggan</Label>

                                        <h3 className="mt-0.5 text-base font-bold text-[#19191C]">
                                            Informasi Pelanggan
                                        </h3>
                                    </div>
                                </div>

                                <div className="mb-4">
                                    {isRegisteredCustomer ? (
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

                                <div className="space-y-4 print:space-y-2">
                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Nama Pelanggan
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-[#19191C]">
                                            {customerName}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Nomor Telepon
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {customerPhone}
                                        </p>
                                    </div>

                                    {isRegisteredCustomer && (
                                        <div>
                                            <p className="text-xs text-gray-400">
                                                ID Pelanggan
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-gray-700">
                                                #{transaction.customer_id}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* INFORMASI PEMBAYARAN */}
                            <section>
                                <div className="mb-5 flex items-center gap-3 print:mb-3">
                                    <div className="h-7 w-1 rounded-full bg-[#842630]" />

                                    <div>
                                        <Label>Pembayaran</Label>

                                        <h3 className="mt-0.5 text-base font-bold text-[#19191C]">
                                            Informasi Pembayaran
                                        </h3>
                                    </div>
                                </div>

                                <div className="space-y-4 print:space-y-2">
                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Metode Pembayaran
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-[#19191C]">
                                            {paymentLabels[
                                                transaction.payment_method
                                            ] ||
                                                transaction.payment_method ||
                                                "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-400">
                                            Waktu Transaksi
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-gray-700">
                                            {formatDate(transaction.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* PRODUCT TABLE */}
                        <section>
                            <div className="mb-4 flex items-end justify-between print:mb-3">
                                <div>
                                    <Label>Ringkasan Pesanan</Label>

                                    <h3 className="mt-1 text-lg font-bold text-[#19191C]">
                                        Rincian Pesanan
                                    </h3>
                                </div>

                                <p className="text-xs text-gray-400">
                                    {totalItems} Item
                                </p>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-gray-100 print:rounded-none">
                                <table className="w-full min-w-[560px] border-collapse text-left">
                                    <thead className="bg-[#FAFAFA]">
                                        <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                            <th className="w-14 px-4 py-3.5 print:py-2.5">
                                                No
                                            </th>

                                            <th className="px-4 py-3.5 print:py-2.5">
                                                Nama Produk
                                            </th>

                                            <th className="px-4 py-3.5 text-center print:py-2.5">
                                                Qty
                                            </th>

                                            <th className="px-4 py-3.5 text-right print:py-2.5">
                                                Harga
                                            </th>

                                            <th className="px-4 py-3.5 text-right print:py-2.5">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {details.length > 0 ? (
                                            details.map((item, index) => (
                                                <tr key={item.id}>
                                                    <td className="px-4 py-4 text-xs text-gray-400 print:py-2.5">
                                                        {String(
                                                            index + 1,
                                                        ).padStart(2, "0")}
                                                    </td>

                                                    <td className="px-4 py-4 text-sm font-bold text-[#19191C] print:py-2.5">
                                                        {item.product?.name ||
                                                            "Produk tidak tersedia"}
                                                    </td>

                                                    <td className="px-4 py-4 text-center text-sm text-gray-600 print:py-2.5">
                                                        {item.quantity}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 text-right text-sm text-gray-600 print:py-2.5">
                                                        {formatRupiah(
                                                            item.price,
                                                        )}
                                                    </td>

                                                    <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-bold text-[#19191C] print:py-2.5">
                                                        {formatRupiah(
                                                            item.subtotal,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="5"
                                                    className="px-4 py-12 text-center text-sm text-gray-400"
                                                >
                                                    Belum ada produk dalam
                                                    transaksi ini.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* TOTAL */}
                        <section className="avoid-break mt-7 flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between print:mt-4">
                            <div>
                                <p className="whitespace-nowrap font-serif text-2xl text-[#842630]">
                                    ありがとうございます
                                </p>

                                <p className="mt-2 text-[10px] tracking-[0.2em] text-gray-400">
                                    ARIGATOU GOZAIMASU
                                </p>

                                <p className="mt-2 max-w-[240px] text-xs leading-relaxed text-gray-500">
                                    Terima kasih atas kepercayaan Anda menikmati
                                    hidangan RALING.
                                </p>
                            </div>

                            <div className="w-full rounded-2xl border border-gray-100 bg-[#FAFAFA] p-5 sm:w-[310px]">
                                <div className="mb-3 flex justify-between text-sm text-gray-500">
                                    <span>Total Jenis Produk</span>

                                    <span className="font-semibold text-[#19191C]">
                                        {details.length}
                                    </span>
                                </div>

                                <div className="flex justify-between border-b border-dashed border-gray-200 pb-4 text-sm text-gray-500">
                                    <span>Total Item</span>

                                    <span className="font-semibold text-[#19191C]">
                                        {totalItems}
                                    </span>
                                </div>

                                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                                    Grand Total
                                </p>

                                <p className="mt-1 whitespace-nowrap text-2xl font-extrabold text-[#842630]">
                                    {formatRupiah(transaction.total_price)}
                                </p>
                            </div>
                        </section>

                        {/* NOTES */}
                        <section className="avoid-break mt-8 border-l-2 border-[#842630] py-1 pl-5 print:mt-4">
                            <Label>Catatan Pesanan</Label>

                            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600">
                                {transaction.notes ||
                                    "Tidak ada catatan untuk transaksi ini."}
                            </p>
                        </section>

                        {/* FOOTER */}
                        <footer className="avoid-break mt-10 border-t border-gray-100 pt-7 print:mt-5 print:pt-4">
                            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                                <div className="text-center sm:text-left">
                                    <p className="text-lg font-black tracking-[0.2em] text-[#842630]">
                                        {settings?.store_name || "RALING"}
                                    </p>

                                    <p className="mt-1 text-[9px] tracking-[0.3em] text-gray-400">
                                        {settings?.description ||
                                            "RAMEN KELILING"}
                                    </p>
                                </div>

                                <div className="text-center sm:text-right">
                                    <p className="text-sm font-bold text-gray-700">
                                        Terima kasih telah memilih RALING.
                                    </p>

                                    <p className="mt-1.5 text-[10px] text-gray-400">
                                        Invoice ini dibuat secara otomatis oleh
                                        sistem RALING.
                                    </p>
                                </div>
                            </div>

                            <div
                                className="mt-7 opacity-30 print:mt-4"
                                style={{
                                    height: "14px",
                                    backgroundImage:
                                        "radial-gradient(circle at 50% 100%, transparent 9px, #842630 9.5px, #842630 10px, transparent 10.5px)",
                                    backgroundSize: "24px 14px",
                                    backgroundRepeat: "repeat-x",
                                }}
                            />
                        </footer>
                    </div>
                </div>
            </div>

            {/* PRINT SETTINGS */}
            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 10mm;
                    }

                    html, body {
                        background: #ffffff !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Sembunyikan sidebar dan topbar AdminLayout */
                    aside,
                    main > header {
                        display: none !important;
                    }

                    main {
                        margin-left: 0 !important;
                        min-height: 0 !important;
                    }

                    main > div {
                        padding: 0 !important;
                    }

                    button {
                        display: none !important;
                    }

                    .avoid-break,
                    tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    thead {
                        display: table-header-group;
                    }

                    .overflow-x-auto {
                        overflow: visible !important;
                    }

                    table {
                        min-width: 0 !important;
                    }
                }
            `}</style>
        </AdminLayout>
    );
}
