import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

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

    const paymentLabels = {
        cash: "Tunai",
        transfer: "Transfer Bank",
        qris: "QRIS",
    };

    const paymentStatus = {
        paid: {
            label: "Lunas",
            style: "bg-emerald-50 text-emerald-700",
        },
        unpaid: {
            label: "Belum Dibayar",
            style: "bg-amber-50 text-amber-700",
        },
        cancelled: {
            label: "Dibatalkan",
            style: "bg-red-50 text-red-700",
        },
    };

    const orderStatus = {
        pending: {
            label: "Menunggu",
            style: "bg-amber-50 text-amber-700",
        },
        processing: {
            label: "Diproses",
            style: "bg-blue-50 text-blue-700",
        },
        completed: {
            label: "Selesai",
            style: "bg-emerald-50 text-emerald-700",
        },
        cancelled: {
            label: "Dibatalkan",
            style: "bg-red-50 text-red-700",
        },
    };

    const payment = paymentStatus[transaction.payment_status] || {
        label: transaction.payment_status,
        style: "bg-gray-100 text-gray-600",
    };

    const order = orderStatus[transaction.order_status] || {
        label: transaction.order_status,
        style: "bg-gray-100 text-gray-600",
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

    return (
        <AdminLayout>
            <Head title={`Detail ${transaction.invoice_number}`} />

            <div className="space-y-7 pb-10">
                {/* Header */}
                <div>
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 text-xs text-gray-400 mb-4">
                        <Link
                            href={route("dashboard")}
                            className="hover:text-[#800020] transition"
                        >
                            Dashboard
                        </Link>

                        <span>/</span>

                        <Link
                            href={route("transactions.index")}
                            className="hover:text-[#800020] transition"
                        >
                            Transaksi
                        </Link>

                        <span>/</span>

                        <span className="text-[#800020] font-semibold">
                            Detail
                        </span>
                    </div>

                    {/* Judul dan Tombol Aksi */}
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                Detail Transaksi
                            </h1>

                            <p className="text-sm text-gray-500 mt-2">
                                Informasi lengkap pesanan pelanggan RALING.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <Link
                                href={route("transactions.index")}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition duration-200"
                            >
                                <span>←</span>
                                Kembali
                            </Link>

                            <Link
                                href={route(
                                    "transactions.invoice",
                                    transaction.id,
                                )}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#800020] hover:bg-[#650019] text-white text-sm font-semibold shadow-sm hover:shadow-md transition duration-200"
                            >
                                <span className="text-base">▤</span>
                                Cetak Invoice
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Informasi Invoice */}
                <section className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                    <div className="bg-[#800020] p-6 md:p-8 text-white">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                            <div>
                                <p className="text-white/70 text-xs uppercase tracking-widest font-semibold">
                                    Invoice Transaksi
                                </p>

                                <h2 className="text-xl md:text-2xl font-extrabold mt-2">
                                    {transaction.invoice_number}
                                </h2>

                                <p className="text-sm text-white/70 mt-2">
                                    Dibuat pada{" "}
                                    {formatDate(transaction.created_at)}
                                </p>
                            </div>

                            <div className="md:text-right">
                                <p className="text-white/70 text-xs uppercase tracking-widest font-semibold">
                                    Total Pembayaran
                                </p>

                                <h2 className="text-2xl md:text-3xl font-extrabold mt-2">
                                    {formatRupiah(transaction.total_price)}
                                </h2>
                            </div>
                        </div>
                    </div>

                    <div className="p-5 md:p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        <div>
                            <p className="text-xs text-gray-400 mb-2">
                                Status Pembayaran
                            </p>

                            <span
                                className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${payment.style}`}
                            >
                                {payment.label}
                            </span>
                        </div>

                        <div>
                            <p className="text-xs text-gray-400 mb-2">
                                Status Pesanan
                            </p>

                            <span
                                className={`inline-flex px-3 py-1.5 rounded-full text-xs font-bold ${order.style}`}
                            >
                                {order.label}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Pengelolaan Status */}
                <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 md:p-6">
                    <div className="mb-5">
                        <h2 className="text-lg font-bold text-gray-900">
                            Pengelolaan Status
                        </h2>

                        <p className="text-sm text-gray-400 mt-1">
                            Perbarui pembayaran dan perkembangan pesanan.
                        </p>
                    </div>

                    {/* Pembayaran */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-4 border-b border-gray-100">
                        <div>
                            <p className="text-sm font-bold text-gray-800">
                                Status Pembayaran
                            </p>

                            <p className="text-xs text-gray-400 mt-1">
                                {transaction.payment_status === "paid"
                                    ? "Pembayaran sudah lunas."
                                    : transaction.payment_status === "cancelled"
                                      ? "Pembayaran dibatalkan."
                                      : "Pembayaran belum diterima."}
                            </p>
                        </div>

                        {transaction.payment_status === "unpaid" &&
                            transaction.order_status !== "cancelled" && (
                                <button
                                    type="button"
                                    onClick={updatePayment}
                                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
                                >
                                    Tandai Lunas
                                </button>
                            )}
                    </div>

                    {/* Status Pesanan */}
                    <div className="pt-5">
                        <p className="text-sm font-bold text-gray-800 mb-1">
                            Status Pesanan
                        </p>

                        <p className="text-xs text-gray-400 mb-4">
                            Pilih status sesuai perkembangan pesanan.
                        </p>

                        {transaction.order_status === "cancelled" ? (
                            <p className="text-sm font-semibold text-red-600">
                                Transaksi ini telah dibatalkan.
                            </p>
                        ) : transaction.order_status === "completed" ? (
                            <p className="text-sm font-semibold text-emerald-600">
                                Pesanan telah selesai.
                            </p>
                        ) : (
                            <div className="flex flex-wrap gap-2">
                                {transaction.order_status === "pending" && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            updateOrderStatus(
                                                "processing",
                                                "Mulai proses pesanan ini?",
                                            )
                                        }
                                        className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
                                    >
                                        Mulai Diproses
                                    </button>
                                )}

                                {transaction.order_status === "processing" && (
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
                                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition disabled:bg-gray-300 disabled:cursor-not-allowed"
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
                                    className="px-4 py-2.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold transition"
                                >
                                    Batalkan Transaksi
                                </button>
                            </div>
                        )}

                        {transaction.order_status === "processing" &&
                            transaction.payment_status !== "paid" && (
                                <p className="text-xs text-amber-600 mt-3">
                                    Pembayaran harus lunas sebelum pesanan dapat
                                    diselesaikan.
                                </p>
                            )}
                    </div>
                </section>

                {/* Informasi Pelanggan dan Pembayaran */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Pelanggan */}
                    <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 md:p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-11 h-11 rounded-xl bg-[#800020]/10 flex items-center justify-center text-[#800020] text-xl">
                                ♙
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Informasi Pelanggan
                                </h2>

                                <p className="text-xs text-gray-400 mt-1">
                                    Data pemesan transaksi.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-1">
                                    Nama Pelanggan
                                </p>

                                <p className="text-sm font-semibold text-gray-800">
                                    {transaction.customer_name}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 mb-1">
                                    Nomor Telepon
                                </p>

                                <p className="text-sm font-semibold text-gray-800">
                                    {transaction.customer_phone || "-"}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Pembayaran */}
                    <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 md:p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 text-xl">
                                Rp
                            </div>

                            <div>
                                <h2 className="font-bold text-gray-900">
                                    Informasi Pembayaran
                                </h2>

                                <p className="text-xs text-gray-400 mt-1">
                                    Rincian metode pembayaran.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-400 mb-1">
                                    Metode Pembayaran
                                </p>

                                <p className="text-sm font-semibold text-gray-800">
                                    {paymentLabels[
                                        transaction.payment_method
                                    ] || transaction.payment_method}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-gray-400 mb-1">
                                    Status Pembayaran
                                </p>

                                <p className="text-sm font-semibold text-gray-800">
                                    {payment.label}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Daftar Produk */}
                <section className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                    <div className="p-5 md:p-6 border-b border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900">
                            Produk yang Dipesan
                        </h2>

                        <p className="text-sm text-gray-400 mt-1">
                            {totalItems} item dari {details.length} jenis
                            produk.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                            <thead className="bg-gray-50">
                                <tr className="text-xs uppercase tracking-wider text-gray-500">
                                    <th className="px-6 py-4 font-semibold">
                                        Produk
                                    </th>

                                    <th className="px-6 py-4 font-semibold text-center">
                                        Jumlah
                                    </th>

                                    <th className="px-6 py-4 font-semibold text-right">
                                        Harga
                                    </th>

                                    <th className="px-6 py-4 font-semibold text-right">
                                        Subtotal
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {details.length > 0 ? (
                                    details.map((item) => (
                                        <tr key={item.id}>
                                            <td className="px-6 py-5">
                                                <p className="text-sm font-bold text-gray-800">
                                                    {item.product?.name ||
                                                        "Produk tidak tersedia"}
                                                </p>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-gray-600 text-center">
                                                {item.quantity}
                                            </td>

                                            <td className="px-6 py-5 text-sm text-gray-600 text-right">
                                                {formatRupiah(item.price)}
                                            </td>

                                            <td className="px-6 py-5 text-sm font-bold text-gray-800 text-right">
                                                {formatRupiah(item.subtotal)}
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

                    {/* Total */}
                    <div className="border-t border-gray-100 p-5 md:p-6">
                        <div className="max-w-sm ml-auto space-y-3">
                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Total Jenis Produk</span>

                                <span className="font-semibold text-gray-800">
                                    {details.length}
                                </span>
                            </div>

                            <div className="flex justify-between text-sm text-gray-500">
                                <span>Total Item</span>

                                <span className="font-semibold text-gray-800">
                                    {totalItems}
                                </span>
                            </div>

                            <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between items-center">
                                <span className="font-bold text-gray-900">
                                    Total Pembayaran
                                </span>

                                <span className="text-xl font-extrabold text-[#800020]">
                                    {formatRupiah(transaction.total_price)}
                                </span>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Catatan */}
                <section className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5 md:p-6">
                    <h2 className="font-bold text-gray-900 mb-3">
                        Catatan Pesanan
                    </h2>

                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                        {transaction.notes ||
                            "Tidak ada catatan untuk transaksi ini."}
                    </p>
                </section>
            </div>
        </AdminLayout>
    );
}
