import React from "react";
import { Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const Icon = ({ name, size = 20 }) => {
    const paths = {
        category: (
            <>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 9h8M8 13h8M8 17h5" />
            </>
        ),
        product: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="m3 8 9 5 9-5M3 13l9 5 9-5M3 8v8l9 5 9-5V8" />
            </>
        ),
        stock: (
            <>
                <path d="M3 7h18v14H3z" />
                <path d="M7 7V4h10v3M7 12h10M7 16h6" />
            </>
        ),
        check: <path d="m5 12 4 4L19 6" />,
        plus: <path d="M12 5v14M5 12h14" />,
        arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m7 14 4-4 4 3 6-7" />
            </>
        ),
        image: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </>
        ),
        money: (
            <>
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <circle cx="12" cy="12" r="3" />
                <path d="M6 9h.01M18 15h.01" />
            </>
        ),
        receipt: (
            <>
                <path d="M4 3h16v18l-3-2-3 2-2-2-3 2-2-2-3 2V3Z" />
                <path d="M8 8h8M8 12h8M8 16h4" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        fire: (
            <>
                <path d="M12 22c4 0 7-3 7-7 0-3-2-5-4-7 0 3-2 4-2 4 0-5-3-9-5-10 1 5-4 8-4 13 0 4 3 7 8 7Z" />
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
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
        >
            {paths[name]}
        </svg>
    );
};

export default function Dashboard({
    stats = {},
    latestProducts = [],
    productsByCategory = [],
    salesLast7Days = [],
    salesLast12Months = [],
    topProducts = [],
    latestTransactions = [],
}) {
    const formatNumber = (number) =>
        new Intl.NumberFormat("id-ID").format(Number(number) || 0);

    const formatRupiah = (price) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(Number(price) || 0);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const maxProducts = Math.max(
        ...productsByCategory.map((item) => Number(item.products_count) || 0),
        1,
    );

    const maxSales = Math.max(
        ...salesLast7Days.map((item) => Number(item.total) || 0),
        1,
    );

    const maxMonthlySales = Math.max(
        ...salesLast12Months.map((item) => Number(item.revenue) || 0),
        1,
    );

    const maxTopProducts = Math.max(
        ...topProducts.map((item) => Number(item.total_sold) || 0),
        1,
    );

    const available = Number(stats.availableProducts) || 0;
    const total = Number(stats.totalProducts) || 0;
    const unavailable = Math.max(total - available, 0);

    const availabilityPercent = total
        ? Math.round((available / total) * 100)
        : 0;

    const salesCards = [
        {
            title: "Omzet Hari Ini",
            value: formatRupiah(stats.revenueToday),
            note: "Pendapatan hari ini",
            icon: "money",
            accent: "bg-green-50 text-green-700",
        },
        {
            title: "Omzet Bulan Ini",
            value: formatRupiah(stats.revenueThisMonth),
            note: "Pendapatan bulan berjalan",
            icon: "chart",
            accent: "bg-rose-50 text-[#842630]",
        },
        {
            title: "Transaksi Hari Ini",
            value: formatNumber(stats.transactionsToday),
            note: "Jumlah transaksi masuk",
            icon: "receipt",
            accent: "bg-blue-50 text-blue-700",
        },
        {
            title: "Pesanan Belum Selesai",
            value: formatNumber(stats.unfinishedOrders),
            note: "Menunggu atau diproses",
            icon: "clock",
            accent: "bg-amber-50 text-amber-700",
        },
    ];

    const inventoryCards = [
        {
            title: "Total Kategori",
            value: stats.totalCategories,
            note: "Kategori menu terdaftar",
            icon: "category",
            accent: "bg-rose-50 text-[#842630]",
        },
        {
            title: "Total Produk",
            value: stats.totalProducts,
            note: "Menu dalam katalog",
            icon: "product",
            accent: "bg-gray-100 text-gray-800",
        },
        {
            title: "Total Persediaan",
            value: stats.totalStock,
            note: "Unit stok produk",
            icon: "stock",
            accent: "bg-amber-50 text-amber-700",
        },
        {
            title: "Produk Tersedia",
            value: stats.availableProducts,
            note: "Menu siap dijual",
            icon: "check",
            accent: "bg-green-50 text-green-700",
        },
    ];

    const getStatus = (status) => {
        const statuses = {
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
                style: "bg-green-50 text-green-700",
            },
            cancelled: {
                label: "Dibatalkan",
                style: "bg-red-50 text-red-700",
            },
        };

        return (
            statuses[status] || {
                label: status || "-",
                style: "bg-gray-100 text-gray-600",
            }
        );
    };

    // Ringkasan total omzet 12 bulan
    const totalYearlyRevenue = salesLast12Months.reduce(
        (sum, item) => sum + (Number(item.revenue) || 0),
        0,
    );

    // Ringkasan total transaksi 12 bulan
    const totalYearlyTransactions = salesLast12Months.reduce(
        (sum, item) => sum + (Number(item.transactions) || 0),
        0,
    );

    return (
        <AdminLayout
            title="Dashboard"
            subtitle="Ringkasan operasional dan penjualan RALING"
        >
            {/* WELCOME */}
            <section className="relative overflow-hidden rounded-2xl bg-[#242428] p-6 text-white shadow-sm sm:p-8">
                <div className="relative z-10 max-w-xl">
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-red-300">
                        Restaurant Management
                    </span>

                    <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
                        Selamat datang di RALING!
                    </h1>

                    <p className="mt-2 text-sm leading-relaxed text-gray-400">
                        Pantau penjualan, transaksi, menu, dan persediaan RALING
                        dalam satu tempat.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            href="/products/create"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#842630] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#9B303B]"
                        >
                            <Icon name="plus" size={16} />
                            Tambah Produk
                        </Link>

                        <Link
                            href="/transactions"
                            className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
                        >
                            Lihat Transaksi
                            <Icon name="arrow" size={15} />
                        </Link>
                    </div>
                </div>

                <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />
                <div className="pointer-events-none absolute -bottom-36 right-24 h-72 w-72 rounded-full border-[35px] border-[#842630]/30" />

                <div className="pointer-events-none absolute right-16 top-1/2 hidden -translate-y-1/2 text-[120px] opacity-10 lg:block">
                    麺
                </div>
            </section>

            {/* SALES STATISTICS */}
            <section>
                <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Statistik Penjualan
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Ringkasan performa penjualan RALING.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {salesCards.map((card) => (
                        <div
                            key={card.title}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-gray-500">
                                    {card.title}
                                </span>

                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                                >
                                    <Icon name={card.icon} size={20} />
                                </div>
                            </div>

                            <div className="mt-5 break-words text-2xl font-bold tracking-tight text-gray-900">
                                {card.value}
                            </div>

                            <p className="mt-2 text-[11px] text-gray-400">
                                {card.note}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-gray-500">
                                Total Seluruh Transaksi
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-gray-900">
                                {formatNumber(stats.totalTransactions)}
                            </h3>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                            <Icon name="receipt" size={23} />
                        </div>
                    </div>
                </div>
            </section>

            {/* CUSTOMER AND MONTHLY STATISTICS */}
            <section>
                <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Statistik Pelanggan & Transaksi
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Ringkasan pelanggan dan performa transaksi bulan ini.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {/* TOTAL PELANGGAN */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500">
                                Total Pelanggan
                            </span>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                                <Icon name="category" size={20} />
                            </div>
                        </div>

                        <div className="mt-5 text-2xl font-bold text-gray-900">
                            {formatNumber(stats.totalCustomers)}
                        </div>

                        <p className="mt-2 text-[11px] text-gray-400">
                            Pelanggan terdaftar
                        </p>
                    </div>

                    {/* PELANGGAN BARU */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500">
                                Pelanggan Baru
                            </span>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-700">
                                <Icon name="plus" size={20} />
                            </div>
                        </div>

                        <div className="mt-5 text-2xl font-bold text-gray-900">
                            {formatNumber(stats.newCustomersThisMonth)}
                        </div>

                        <p className="mt-2 text-[11px] text-gray-400">
                            Terdaftar bulan ini
                        </p>
                    </div>

                    {/* TRANSAKSI BULAN INI */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500">
                                Transaksi Bulan Ini
                            </span>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                                <Icon name="receipt" size={20} />
                            </div>
                        </div>

                        <div className="mt-5 text-2xl font-bold text-gray-900">
                            {formatNumber(stats.transactionsThisMonth)}
                        </div>

                        <p className="mt-2 text-[11px] text-gray-400">
                            Seluruh transaksi masuk
                        </p>
                    </div>

                    {/* RATA-RATA TRANSAKSI */}
                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-gray-500">
                                Rata-rata Transaksi
                            </span>
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                                <Icon name="money" size={20} />
                            </div>
                        </div>

                        <div className="mt-5 break-words text-xl font-bold text-gray-900">
                            {formatRupiah(stats.averageTransactionThisMonth)}
                        </div>

                        <p className="mt-2 text-[11px] text-gray-400">
                            Rata-rata transaksi lunas bulan ini
                        </p>
                    </div>
                </div>

                <div className="mt-4 flex justify-end">
                    <Link
                        href="/customers"
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-bold text-[#842630] transition hover:border-[#842630] hover:bg-red-50"
                    >
                        Kelola Pelanggan
                        <Icon name="arrow" size={15} />
                    </Link>
                </div>
            </section>

            {/* DAILY SALES CHART */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Grafik Penjualan Harian
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Pendapatan tujuh hari terakhir.
                        </p>
                    </div>

                    <div className="rounded-lg bg-red-50 p-2 text-[#842630]">
                        <Icon name="chart" size={19} />
                    </div>
                </div>

                {salesLast7Days.length > 0 ? (
                    <div className="mt-8 flex h-64 items-end justify-between gap-3 border-b border-gray-100 px-1">
                        {salesLast7Days.map((day) => {
                            const value = Number(day.total) || 0;
                            const height =
                                value > 0
                                    ? Math.max((value / maxSales) * 100, 4)
                                    : 0;

                            return (
                                <div
                                    key={day.date}
                                    className="group flex h-full flex-1 flex-col items-center justify-end"
                                >
                                    <div className="mb-2 text-center opacity-0 transition group-hover:opacity-100">
                                        <span className="rounded bg-gray-900 px-2 py-1 text-[9px] text-white">
                                            {formatRupiah(value)}
                                        </span>
                                    </div>

                                    <div
                                        className="w-full max-w-12 rounded-t-lg bg-[#842630] transition-all duration-500 hover:bg-[#A33A46]"
                                        style={{
                                            height: `${height}%`,
                                            minHeight:
                                                value > 0 ? "6px" : "0px",
                                        }}
                                        title={formatRupiah(value)}
                                    />

                                    <span className="mt-3 whitespace-nowrap text-[9px] font-medium text-gray-500 sm:text-[10px]">
                                        {day.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="mt-8 rounded-xl bg-gray-50 p-10 text-center text-xs text-gray-500">
                        Belum ada data penjualan.
                    </div>
                )}

                <div className="mt-5 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#842630]" />
                    <span className="text-[10px] text-gray-500">
                        Total penjualan dari transaksi yang sudah dibayar.
                    </span>
                </div>
            </section>

            {/* MONTHLY SALES CHART */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Grafik Penjualan Bulanan
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Perbandingan omzet selama 12 bulan terakhir.
                        </p>
                    </div>

                    <div className="rounded-lg bg-red-50 p-2 text-[#842630]">
                        <Icon name="chart" size={19} />
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-[11px] font-medium text-gray-500">
                            Total Omzet 12 Bulan
                        </p>

                        <h4 className="mt-2 break-words text-lg font-bold text-[#842630]">
                            {formatRupiah(totalYearlyRevenue)}
                        </h4>
                    </div>

                    <div className="rounded-xl bg-gray-50 p-4">
                        <p className="text-[11px] font-medium text-gray-500">
                            Total Transaksi Lunas 12 Bulan
                        </p>

                        <h4 className="mt-2 text-lg font-bold text-gray-900">
                            {formatNumber(totalYearlyTransactions)}
                        </h4>
                    </div>
                </div>

                {salesLast12Months.length > 0 ? (
                    <>
                        <div className="mt-8 overflow-x-auto pb-3">
                            <div className="flex h-64 min-w-[650px] items-end justify-between gap-2 border-b border-gray-100 px-2">
                                {salesLast12Months.map((month) => {
                                    const revenue = Number(month.revenue) || 0;

                                    const height =
                                        revenue > 0
                                            ? Math.max(
                                                  (revenue / maxMonthlySales) *
                                                      100,
                                                  4,
                                              )
                                            : 0;

                                    return (
                                        <div
                                            key={month.month}
                                            className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                                        >
                                            <div className="mb-2 text-center opacity-0 transition group-hover:opacity-100">
                                                <span className="whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-[9px] text-white">
                                                    {formatRupiah(revenue)}
                                                </span>
                                            </div>

                                            <div
                                                className="w-full max-w-10 rounded-t-md bg-[#842630] transition-all duration-500 hover:bg-[#A33A46]"
                                                style={{
                                                    height: `${height}%`,
                                                    minHeight:
                                                        revenue > 0
                                                            ? "6px"
                                                            : "0px",
                                                }}
                                                title={`${month.label}: ${formatRupiah(revenue)}`}
                                            />

                                            <span className="mt-3 whitespace-nowrap text-[9px] font-medium text-gray-500">
                                                {month.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="mt-6 overflow-x-auto">
                            <table className="w-full min-w-[500px] text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        <th className="px-4 py-3">Bulan</th>
                                        <th className="px-4 py-3">Omzet</th>
                                        <th className="px-4 py-3 text-right">
                                            Transaksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {salesLast12Months.map((month) => (
                                        <tr
                                            key={month.month}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3 text-xs font-semibold text-gray-700">
                                                {month.label}
                                            </td>

                                            <td className="px-4 py-3 text-xs font-bold text-[#842630]">
                                                {formatRupiah(month.revenue)}
                                            </td>

                                            <td className="px-4 py-3 text-right text-xs font-semibold text-gray-700">
                                                {formatNumber(
                                                    month.transactions,
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                ) : (
                    <div className="mt-8 rounded-xl bg-gray-50 p-10 text-center text-xs text-gray-500">
                        Belum ada data penjualan bulanan.
                    </div>
                )}

                <div className="mt-5 flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#842630]" />
                    <span className="text-[10px] text-gray-500">
                        Omzet dihitung dari transaksi lunas dan tidak
                        dibatalkan.
                    </span>
                </div>
            </section>

            {/* TOP PRODUCTS */}
            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Produk Terlaris
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Lima produk dengan jumlah penjualan tertinggi.
                        </p>
                    </div>

                    <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                        <Icon name="fire" size={20} />
                    </div>
                </div>

                {topProducts.length > 0 ? (
                    <div className="mt-7 space-y-6">
                        {topProducts.map((product, index) => {
                            const sold = Number(product.total_sold) || 0;
                            const percentage = (sold / maxTopProducts) * 100;

                            return (
                                <div key={product.id}>
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-xs font-bold text-[#842630]">
                                                {index + 1}
                                            </div>

                                            <span className="truncate text-xs font-semibold text-gray-800">
                                                {product.name}
                                            </span>
                                        </div>

                                        <span className="shrink-0 text-xs font-bold text-gray-700">
                                            {formatNumber(sold)} terjual
                                        </span>
                                    </div>

                                    <div className="ml-12 h-2 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-[#842630] transition-all duration-700"
                                            style={{
                                                width: `${percentage}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="mt-6 rounded-xl bg-gray-50 p-8 text-center text-xs text-gray-500">
                        Belum ada produk yang terjual.
                    </div>
                )}
            </section>

            {/* CATEGORY AND INVENTORY */}
            <section>
                <div className="mb-4">
                    <h3 className="text-base font-bold text-gray-900">
                        Ringkasan Inventaris
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                        Informasi kategori dan persediaan produk.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {inventoryCards.map((card) => (
                        <div
                            key={card.title}
                            className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-gray-500">
                                    {card.title}
                                </span>

                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                                >
                                    <Icon name={card.icon} size={20} />
                                </div>
                            </div>

                            <div className="mt-5 text-3xl font-bold text-gray-900">
                                {formatNumber(card.value)}
                            </div>

                            <p className="mt-2 text-[11px] text-gray-400">
                                {card.note}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CATEGORY ANALYTICS */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">
                                Distribusi Produk
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                Jumlah produk berdasarkan kategori.
                            </p>
                        </div>

                        <div className="rounded-lg bg-red-50 p-2 text-[#842630]">
                            <Icon name="chart" size={19} />
                        </div>
                    </div>

                    {productsByCategory.length > 0 ? (
                        <div className="mt-8 space-y-6">
                            {productsByCategory.map((category) => {
                                const count =
                                    Number(category.products_count) || 0;

                                const percentage = total
                                    ? Math.round((count / total) * 100)
                                    : 0;

                                return (
                                    <div key={category.id}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-xs font-semibold text-gray-700">
                                                {category.name}
                                            </span>

                                            <span className="text-xs text-gray-500">
                                                {count} produk · {percentage}%
                                            </span>
                                        </div>

                                        <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                                            <div
                                                className="h-full rounded-full bg-[#842630] transition-all duration-700"
                                                style={{
                                                    width: `${(count / maxProducts) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-8 rounded-xl bg-gray-50 p-8 text-center text-xs text-gray-500">
                            Belum ada data kategori.
                        </div>
                    )}

                    <div className="mt-8 border-t border-gray-100 pt-5">
                        <Link
                            href="/categories"
                            className="text-xs font-bold text-[#842630] hover:underline"
                        >
                            Kelola kategori →
                        </Link>
                    </div>
                </div>

                {/* INVENTORY AVAILABILITY */}
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">
                                Ketersediaan Menu
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                                Status katalog produk.
                            </p>
                        </div>

                        <Icon name="stock" size={20} />
                    </div>

                    <div className="mt-8 flex items-center justify-center">
                        <div
                            className="relative flex h-40 w-40 items-center justify-center rounded-full"
                            style={{
                                background: `conic-gradient(#842630 ${availabilityPercent * 3.6}deg, #E9E9EC 0deg)`,
                            }}
                        >
                            <div className="flex h-[126px] w-[126px] flex-col items-center justify-center rounded-full bg-white">
                                <span className="text-3xl font-bold text-gray-900">
                                    {availabilityPercent}%
                                </span>

                                <span className="text-[10px] text-gray-400">
                                    Tersedia
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#842630]" />
                                <span className="text-xs text-gray-600">
                                    Tersedia
                                </span>
                            </div>

                            <span className="text-xs font-bold">
                                {available}
                            </span>
                        </div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-gray-300" />
                                <span className="text-xs text-gray-600">
                                    Tidak tersedia
                                </span>
                            </div>

                            <span className="text-xs font-bold">
                                {unavailable}
                            </span>
                        </div>
                    </div>

                    <Link
                        href="/products"
                        className="mt-7 block rounded-lg border border-gray-200 py-3 text-center text-xs font-bold text-gray-700 transition hover:border-[#842630] hover:text-[#842630]"
                    >
                        Kelola Ketersediaan
                    </Link>
                </div>
            </section>

            {/* LATEST TRANSACTIONS */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Transaksi Terbaru
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Lima transaksi terakhir yang masuk.
                        </p>
                    </div>

                    <Link
                        href="/transactions"
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#842630] hover:underline"
                    >
                        Lihat semua transaksi
                        <Icon name="arrow" size={15} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left">
                        <thead className="bg-[#FAFAFA]">
                            <tr className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                <th className="px-6 py-4">Invoice</th>
                                <th className="px-6 py-4">Pelanggan</th>
                                <th className="px-6 py-4">Tanggal</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Pembayaran</th>
                                <th className="px-6 py-4">Pesanan</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {latestTransactions.length > 0 ? (
                                latestTransactions.map((transaction) => {
                                    const orderStatus = getStatus(
                                        transaction.order_status,
                                    );

                                    const paymentStatus =
                                        transaction.payment_status === "paid"
                                            ? {
                                                  label: "Lunas",
                                                  style: "bg-green-50 text-green-700",
                                              }
                                            : {
                                                  label: "Belum dibayar",
                                                  style: "bg-amber-50 text-amber-700",
                                              };

                                    return (
                                        <tr
                                            key={transaction.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <Link
                                                    href={`/transactions/${transaction.id}`}
                                                    className="text-xs font-bold text-[#842630] hover:underline"
                                                >
                                                    {transaction.invoice_number}
                                                </Link>
                                            </td>

                                            <td className="px-6 py-4 text-xs font-semibold text-gray-700">
                                                {transaction.customer_name ||
                                                    "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-xs text-gray-500">
                                                {formatDate(
                                                    transaction.created_at,
                                                )}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-xs font-bold text-gray-800">
                                                {formatRupiah(
                                                    transaction.total_price,
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${paymentStatus.style}`}
                                                >
                                                    {paymentStatus.label}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${orderStatus.style}`}
                                                >
                                                    {orderStatus.label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td
                                        colSpan="6"
                                        className="px-6 py-12 text-center text-xs text-gray-400"
                                    >
                                        Belum ada transaksi.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* LATEST PRODUCTS */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900">
                            Produk Terbaru
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Daftar lima produk yang terakhir ditambahkan.
                        </p>
                    </div>

                    <Link
                        href="/products"
                        className="inline-flex items-center gap-2 text-xs font-bold text-[#842630] hover:underline"
                    >
                        Lihat semua produk
                        <Icon name="arrow" size={15} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left">
                        <thead className="bg-[#FAFAFA]">
                            <tr className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                <th className="px-6 py-4">Produk</th>
                                <th className="px-6 py-4">Kategori</th>
                                <th className="px-6 py-4">Harga</th>
                                <th className="px-6 py-4">Stok</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {latestProducts.length > 0 ? (
                                latestProducts.map((product) => (
                                    <tr
                                        key={product.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {product.image ? (
                                                    <img
                                                        src={`/storage/${product.image}`}
                                                        alt={product.name}
                                                        className="h-12 w-12 rounded-xl object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
                                                        <Icon name="image" />
                                                    </div>
                                                )}

                                                <span className="text-xs font-bold text-gray-800">
                                                    {product.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-gray-500">
                                            {product.category?.name || "-"}
                                        </td>

                                        <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-gray-800">
                                            {formatRupiah(product.price)}
                                        </td>

                                        <td className="px-6 py-4 text-xs font-semibold text-gray-700">
                                            {formatNumber(product.stock)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                                                    product.is_available
                                                        ? "bg-green-50 text-green-700"
                                                        : "bg-red-50 text-red-700"
                                                }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        product.is_available
                                                            ? "bg-green-500"
                                                            : "bg-red-500"
                                                    }`}
                                                />

                                                {product.is_available
                                                    ? "Tersedia"
                                                    : "Tidak tersedia"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan="5"
                                        className="px-6 py-12 text-center text-xs text-gray-400"
                                    >
                                        Belum ada produk. Silakan tambahkan
                                        produk terlebih dahulu.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* FOOTER */}
            <footer className="flex flex-col justify-between gap-2 border-t border-gray-200 py-5 text-[10px] text-gray-400 sm:flex-row">
                <span>
                    © {new Date().getFullYear()} RALING - Ramen Keliling
                </span>

                <span>Restaurant Management System · Version 1.0.0</span>
            </footer>
        </AdminLayout>
    );
}
