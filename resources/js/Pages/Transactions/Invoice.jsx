import React from "react";
import { Head, router } from "@inertiajs/react";

export default function Invoice({ transaction }) {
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
        paid: "LUNAS",
        unpaid: "BELUM DIBAYAR",
        cancelled: "DIBATALKAN",
    };

    const orderStatus = {
        pending: "Menunggu",
        processing: "Diproses",
        completed: "Selesai",
        cancelled: "Dibatalkan",
    };

    const details = transaction.details || [];

    const totalItems = details.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0,
    );

    const statusColor = {
        paid: "text-emerald-700 bg-emerald-50",
        unpaid: "text-amber-700 bg-amber-50",
        cancelled: "text-red-700 bg-red-50",
    };

    return (
        <>
            <Head title={`Invoice ${transaction.invoice_number}`} />

            <div className="min-h-screen bg-[#e9e5dc] px-4 py-8 md:py-12 print:min-h-0 print:bg-[#fffdf7] print:p-0">
                {/* ACTION BAR */}
                <div className="max-w-[850px] mx-auto mb-6 flex justify-between items-center print:hidden">
                    <button
                        onClick={() =>
                            router.visit(
                                route("transactions.show", transaction.id),
                            )
                        }
                        className="flex items-center gap-2 px-5 py-3 bg-white border border-[#ded8cb] rounded-lg text-sm font-semibold text-[#51483e] hover:bg-[#f8f5ee] transition"
                    >
                        <span>←</span>
                        Kembali
                    </button>

                    <button
                        onClick={() => window.print()}
                        className="flex items-center gap-2 px-6 py-3 bg-[#800020] hover:bg-[#620018] rounded-lg text-white text-sm font-bold transition shadow-lg shadow-[#800020]/10"
                    >
                        <span>▤</span>
                        Cetak Invoice
                    </button>
                </div>

                {/* INVOICE PAPER */}
                <main className="relative max-w-[850px] mx-auto bg-[#fffdf7] shadow-2xl shadow-[#55452e]/10 overflow-hidden print:max-w-none print:shadow-none">
                    {/* TOP DECORATIVE STRIP */}
                    <div className="h-2 bg-[#800020]" />

                    {/* HEADER */}
                    <header className="avoid-break relative px-7 py-9 md:px-14 md:py-12 print:px-10 print:py-6 border-b border-[#e9e2d5] overflow-hidden">
                        {/* Decorative sun */}
                        <div className="absolute right-[-35px] top-[-65px] w-64 h-64 rounded-full border-[22px] border-[#800020]/[0.035] pointer-events-none" />

                        <div className="absolute right-12 top-10 w-28 h-28 rounded-full bg-[#800020]/[0.035] pointer-events-none" />

                        <div className="relative flex flex-col sm:flex-row sm:justify-between gap-8 print:gap-6">
                            {/* Brand */}
                            <div>
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-full bg-[#800020] flex items-center justify-center relative shrink-0">
                                        <div className="w-11 h-11 rounded-full border border-white/70 flex items-center justify-center">
                                            <span className="text-white text-2xl font-serif">
                                                日
                                            </span>
                                        </div>
                                    </div>

                                    <div>
                                        <h1 className="text-4xl md:text-5xl font-black tracking-[0.12em] text-[#800020]">
                                            RALING
                                        </h1>

                                        <p className="text-[10px] font-bold tracking-[0.35em] text-[#887968] mt-1">
                                            RAMEN KELILING
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-7 print:mt-3">
                                    <p className="text-xs text-[#897d6b] tracking-widest">
                                        味わいの旅
                                    </p>

                                    <p className="text-sm text-[#756b5d] mt-2">
                                        Terima kasih telah menjadi bagian dari
                                        perjalanan rasa RALING.
                                    </p>
                                </div>
                            </div>

                            {/* Invoice Identity */}
                            <div className="sm:text-right relative z-10">
                                <p className="text-[11px] tracking-[0.35em] font-bold text-[#a28e75]">
                                    OFFICIAL DOCUMENT
                                </p>

                                <h2 className="text-3xl font-black tracking-widest text-[#28231e] mt-2">
                                    INVOICE
                                </h2>

                                <div className="inline-block mt-4 print:mt-3 px-4 py-3 bg-[#f5eee4] border-l-[3px] border-[#800020] sm:min-w-[210px] sm:text-left">
                                    <p className="text-[9px] uppercase tracking-widest text-[#98866f]">
                                        Invoice Number
                                    </p>

                                    <p className="text-sm font-bold text-[#800020] mt-1">
                                        {transaction.invoice_number}
                                    </p>
                                </div>

                                <p className="text-xs text-[#827666] mt-3">
                                    {formatDate(transaction.created_at)}
                                </p>
                            </div>
                        </div>
                    </header>

                    <div className="px-7 py-8 md:px-14 md:py-10 print:px-10 print:py-5">
                        {/* STATUS */}
                        <div className="avoid-break flex flex-wrap items-center justify-between gap-4 pb-7 print:pb-4 border-b border-[#e9e2d5]">
                            <div>
                                <p className="text-[10px] font-bold tracking-[0.25em] text-[#a08d75]">
                                    TRANSACTION STATUS
                                </p>

                                <p className="text-sm font-bold text-[#383027] mt-2">
                                    Informasi transaksi
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <span
                                    className={`px-3 py-2 rounded text-[10px] font-black tracking-wider ${statusColor[transaction.payment_status] || "bg-gray-100 text-gray-600"}`}
                                >
                                    {paymentStatus[
                                        transaction.payment_status
                                    ] || transaction.payment_status}
                                </span>

                                <span className="px-3 py-2 rounded bg-[#f3eee5] text-[#78654d] text-[10px] font-black tracking-wider">
                                    {orderStatus[transaction.order_status] ||
                                        transaction.order_status}
                                </span>
                            </div>
                        </div>

                        {/* CUSTOMER AND PAYMENT */}
                        <div className="avoid-break grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12 py-9 print:gap-8 print:py-5">
                            <section>
                                <div className="flex items-center gap-3 mb-6 print:mb-4">
                                    <div className="w-1 h-7 bg-[#800020]" />

                                    <div>
                                        <p className="text-[10px] font-bold tracking-[0.2em] text-[#a08d75]">
                                            CUSTOMER DETAILS
                                        </p>

                                        <h3 className="text-base font-bold text-[#332b23] mt-1">
                                            Informasi Pelanggan
                                        </h3>
                                    </div>
                                </div>

                                <div className="space-y-5 print:space-y-3">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-[#a08d75]">
                                            Nama Pelanggan
                                        </p>

                                        <p className="text-sm font-bold text-[#393027] mt-2 print:mt-1">
                                            {transaction.customer_name}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-[#a08d75]">
                                            Nomor Telepon
                                        </p>

                                        <p className="text-sm font-semibold text-[#554b3e] mt-2 print:mt-1">
                                            {transaction.customer_phone || "-"}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            <section>
                                <div className="flex items-center gap-3 mb-6 print:mb-4">
                                    <div className="w-1 h-7 bg-[#800020]" />

                                    <div>
                                        <p className="text-[10px] font-bold tracking-[0.2em] text-[#a08d75]">
                                            PAYMENT DETAILS
                                        </p>

                                        <h3 className="text-base font-bold text-[#332b23] mt-1">
                                            Informasi Pembayaran
                                        </h3>
                                    </div>
                                </div>

                                <div className="space-y-5 print:space-y-3">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-[#a08d75]">
                                            Metode Pembayaran
                                        </p>

                                        <p className="text-sm font-bold text-[#393027] mt-2 print:mt-1">
                                            {paymentLabels[
                                                transaction.payment_method
                                            ] ||
                                                transaction.payment_method ||
                                                "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-[#a08d75]">
                                            Waktu Transaksi
                                        </p>

                                        <p className="text-sm font-semibold text-[#554b3e] mt-2 print:mt-1">
                                            {formatDate(transaction.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* PRODUCT TABLE (boleh terbelah antar halaman, baris tidak terpotong) */}
                        <section className="mt-2">
                            <div className="flex items-end justify-between mb-5 print:mb-3">
                                <div>
                                    <p className="text-[10px] font-bold tracking-[0.25em] text-[#a08d75]">
                                        ORDER SUMMARY
                                    </p>

                                    <h3 className="text-xl font-bold text-[#332b23] mt-2 print:mt-1">
                                        Rincian Pesanan
                                    </h3>
                                </div>

                                <p className="text-xs text-[#98866f]">
                                    {totalItems} Item
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[580px] text-left border-collapse">
                                    <thead>
                                        <tr className="border-y border-[#ded5c6]">
                                            <th className="py-4 print:py-3 pr-3 text-[10px] tracking-widest uppercase text-[#8d7a63] font-bold w-12">
                                                No
                                            </th>

                                            <th className="py-4 print:py-3 px-3 text-[10px] tracking-widest uppercase text-[#8d7a63] font-bold">
                                                Nama Produk
                                            </th>

                                            <th className="py-4 print:py-3 px-3 text-[10px] tracking-widest uppercase text-[#8d7a63] font-bold text-center">
                                                Qty
                                            </th>

                                            <th className="py-4 print:py-3 px-3 text-[10px] tracking-widest uppercase text-[#8d7a63] font-bold text-right">
                                                Harga
                                            </th>

                                            <th className="py-4 print:py-3 pl-3 text-[10px] tracking-widest uppercase text-[#8d7a63] font-bold text-right">
                                                Subtotal
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {details.length > 0 ? (
                                            details.map((item, index) => (
                                                <tr
                                                    key={item.id}
                                                    className="border-b border-[#eee8de] hover:bg-[#faf7f0] transition-colors"
                                                >
                                                    <td className="py-5 print:py-3 pr-3 text-xs text-[#a08d75]">
                                                        {String(
                                                            index + 1,
                                                        ).padStart(2, "0")}
                                                    </td>

                                                    <td className="py-5 print:py-3 px-3">
                                                        <p className="text-sm font-bold text-[#393027]">
                                                            {item.product
                                                                ?.name ||
                                                                "Produk tidak tersedia"}
                                                        </p>
                                                    </td>

                                                    <td className="py-5 print:py-3 px-3 text-sm text-[#665b4e] text-center">
                                                        {item.quantity}
                                                    </td>

                                                    <td className="py-5 print:py-3 px-3 text-sm text-[#665b4e] text-right whitespace-nowrap">
                                                        {formatRupiah(
                                                            item.price,
                                                        )}
                                                    </td>

                                                    <td className="py-5 print:py-3 pl-3 text-sm font-bold text-[#393027] text-right whitespace-nowrap">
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
                                                    className="py-12 text-center text-sm text-[#a08d75]"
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

                        {/* TOTAL SUMMARY */}
                        <section className="avoid-break mt-8 print:mt-5 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-7">
                            {/* Japanese decoration */}
                            <div>
                                <p className="text-2xl md:text-3xl font-serif text-[#800020] whitespace-nowrap">
                                    ありがとうございます
                                </p>

                                <p className="text-[10px] tracking-[0.2em] text-[#a08d75] mt-3 print:mt-2">
                                    ARIGATOU GOZAIMASU
                                </p>

                                <p className="text-xs text-[#887b69] leading-relaxed mt-3 print:mt-2 max-w-[240px]">
                                    Terima kasih atas kepercayaan Anda menikmati
                                    hidangan RALING.
                                </p>
                            </div>

                            {/* Total panel */}
                            <div className="w-full sm:w-[310px] bg-[#f5eee4] p-6 print:p-5 border border-[#e8ddce]">
                                <div className="flex justify-between text-xs text-[#84745f] mb-4 print:mb-3">
                                    <span>Total Jenis Produk</span>
                                    <span className="font-bold text-[#393027]">
                                        {details.length}
                                    </span>
                                </div>

                                <div className="flex justify-between text-xs text-[#84745f] pb-5 print:pb-4 border-b border-[#ddd0bd]">
                                    <span>Total Item</span>
                                    <span className="font-bold text-[#393027]">
                                        {totalItems}
                                    </span>
                                </div>

                                <p className="text-[10px] font-bold tracking-[0.2em] text-[#927c61] mt-5 print:mt-4">
                                    GRAND TOTAL
                                </p>

                                <p className="text-2xl md:text-[27px] font-black text-[#800020] mt-2 whitespace-nowrap">
                                    {formatRupiah(transaction.total_price)}
                                </p>
                            </div>
                        </section>

                        {/* NOTES */}
                        <section className="avoid-break mt-9 print:mt-5 border-l-2 border-[#800020] pl-5 py-2">
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#a08d75]">
                                Catatan Pesanan
                            </p>

                            <p className="text-sm text-[#665b4e] mt-2 leading-relaxed whitespace-pre-line">
                                {transaction.notes ||
                                    "Tidak ada catatan untuk transaksi ini."}
                            </p>
                        </section>

                        {/* FOOTER */}
                        <footer className="avoid-break mt-12 pt-8 print:mt-6 print:pt-4 border-t border-[#e9e2d5]">
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-5">
                                <div className="text-center sm:text-left">
                                    <p className="text-lg font-black tracking-[0.2em] text-[#800020]">
                                        RALING
                                    </p>

                                    <p className="text-[9px] tracking-[0.3em] text-[#a08d75] mt-1">
                                        RAMEN KELILING
                                    </p>
                                </div>

                                <div className="text-center sm:text-right">
                                    <p className="text-sm font-bold text-[#554b3e]">
                                        Terima kasih telah memilih RALING.
                                    </p>

                                    <p className="text-[10px] text-[#a08d75] mt-2">
                                        Invoice ini dibuat secara otomatis oleh
                                        sistem RALING.
                                    </p>
                                </div>
                            </div>

                            {/* Japanese wave-inspired pattern (satu baris) */}
                            <div
                                className="mt-8 print:mt-4 opacity-40"
                                style={{
                                    height: "14px",
                                    backgroundImage: `radial-gradient(circle at 50% 100%, transparent 9px, #800020 9.5px, #800020 10px, transparent 10.5px)`,
                                    backgroundSize: "24px 14px",
                                    backgroundRepeat: "repeat-x",
                                    backgroundPosition: "0 0",
                                }}
                            />
                        </footer>
                    </div>
                </main>
            </div>

            {/* PRINT SETTINGS */}
            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 10mm;
                    }

                    /* warna krem mengisi seluruh halaman, termasuk area margin */
                    html, body {
                        background: #fffdf7 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    button {
                        display: none !important;
                    }

                    main {
                        width: 100% !important;
                        max-width: none !important;
                        box-shadow: none !important;
                        overflow: visible !important;
                    }

                    /* hanya blok kecil yang dijaga agar tidak terpotong;
                       blok besar (tabel) dibiarkan mengalir antar halaman */
                    .avoid-break,
                    tr {
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    /* header tabel diulang jika pesanan melewati 1 halaman */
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
        </>
    );
}
