import React, { useState } from "react";
import { Head, Link } from "@inertiajs/react";

const Icon = ({ name, size = 20 }) => {
    const paths = {
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
            </>
        ),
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
        check: (
            <>
                <path d="m5 12 4 4L19 6" />
            </>
        ),
        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
            </>
        ),
        arrow: (
            <>
                <path d="M5 12h14M13 6l6 6-6 6" />
            </>
        ),
        menu: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
            </>
        ),
        close: (
            <>
                <path d="m18 6-12 12M6 6l12 12" />
            </>
        ),
        clock: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
            </>
        ),
        utensils: (
            <>
                <path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3v18M17 3c-3 3-3 8 0 10" />
            </>
        ),
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m7 14 4-4 4 3 6-7" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        bell: (
            <>
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        image: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </>
        ),
        warning: (
            <>
                <path d="m12 3 10 18H2L12 3Z" />
                <path d="M12 9v4M12 17h.01" />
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

const NavItem = ({ href, icon, children, active, onClick }) => (
    <Link
        href={href}
        onClick={onClick}
        className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all ${
            active
                ? "bg-[#842630] text-white shadow-lg shadow-black/10"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`}
    >
        <Icon name={icon} size={19} />
        {children}
    </Link>
);

export default function Dashboard({
    stats = {},
    latestProducts = [],
    productsByCategory = [],
}) {
    const [mobileMenu, setMobileMenu] = useState(false);

    const formatNumber = (number) =>
        new Intl.NumberFormat("id-ID").format(number || 0);

    const formatRupiah = (price) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(price || 0);

    const maxProducts = Math.max(
        ...productsByCategory.map((item) => Number(item.products_count) || 0),
        1,
    );

    const available = Number(stats.availableProducts) || 0;
    const total = Number(stats.totalProducts) || 0;
    const unavailable = Math.max(total - available, 0);
    const availabilityPercent = total
        ? Math.round((available / total) * 100)
        : 0;

    const today = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());

    const cards = [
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

    const sidebar = (
        <div className="flex h-full flex-col bg-[#19191C] text-white">
            <div className="border-b border-white/10 px-6 py-7">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630] text-white">
                        <Icon name="utensils" size={23} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-[0.15em]">
                            RALING
                        </h1>
                        <p className="mt-0.5 text-[10px] tracking-[0.22em] text-gray-400">
                            RAMEN KELILING
                        </p>
                    </div>
                </div>
            </div>

            <div className="px-4 pt-8">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                    Workspace
                </p>

                <nav className="space-y-2">
                    <NavItem
                        href="/dashboard"
                        icon="dashboard"
                        active={true}
                        onClick={() => setMobileMenu(false)}
                    >
                        Dashboard
                    </NavItem>

                    <NavItem
                        href="/categories"
                        icon="category"
                        onClick={() => setMobileMenu(false)}
                    >
                        Kategori
                    </NavItem>

                    <NavItem
                        href="/products"
                        icon="product"
                        onClick={() => setMobileMenu(false)}
                    >
                        Produk
                    </NavItem>
                </nav>
            </div>

            <div className="mt-9 px-4">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                    Quick Access
                </p>

                <nav className="space-y-2">
                    <NavItem
                        href="/categories/create"
                        icon="plus"
                        onClick={() => setMobileMenu(false)}
                    >
                        Tambah Kategori
                    </NavItem>

                    <NavItem
                        href="/products/create"
                        icon="plus"
                        onClick={() => setMobileMenu(false)}
                    >
                        Tambah Produk
                    </NavItem>
                </nav>
            </div>

            <div className="mt-auto p-4">
                <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-green-400" />
                        <span className="text-xs font-semibold text-gray-200">
                            Sistem Berjalan
                        </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                        RALING Management System
                    </p>
                    <p className="mt-3 text-[10px] text-gray-600">
                        Version 1.0.0
                    </p>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <Head title="Dashboard - RALING" />

            <div className="min-h-screen bg-[#F5F5F6] text-gray-900">
                {/* DESKTOP SIDEBAR */}
                <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] md:block">
                    {sidebar}
                </aside>

                {/* MOBILE SIDEBAR */}
                {mobileMenu && (
                    <div className="fixed inset-0 z-50 md:hidden">
                        <button
                            aria-label="Tutup menu"
                            onClick={() => setMobileMenu(false)}
                            className="absolute inset-0 bg-black/60"
                        />
                        <aside className="relative h-full w-[280px] shadow-2xl">
                            <button
                                onClick={() => setMobileMenu(false)}
                                className="absolute right-3 top-4 z-10 rounded-lg bg-white/10 p-2 text-white"
                                aria-label="Tutup sidebar"
                            >
                                <Icon name="close" />
                            </button>
                            {sidebar}
                        </aside>
                    </div>
                )}

                {/* MAIN */}
                <main className="min-h-screen md:ml-[260px]">
                    {/* TOPBAR */}
                    <header className="sticky top-0 z-20 flex min-h-[82px] items-center justify-between border-b border-gray-200 bg-white/95 px-5 backdrop-blur sm:px-8">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileMenu(true)}
                                className="rounded-lg border border-gray-200 p-2 md:hidden"
                                aria-label="Buka menu"
                            >
                                <Icon name="menu" />
                            </button>

                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Dashboard
                                </h2>
                                <p className="hidden text-xs text-gray-500 sm:block">
                                    Ringkasan operasional RALING
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 sm:gap-5">
                            <div className="hidden items-center gap-2 text-sm text-gray-500 sm:flex">
                                <Icon name="calendar" size={17} />
                                {today}
                            </div>

                            <div className="flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2">
                                <span className="h-2 w-2 rounded-full bg-green-500" />
                                <span className="text-xs font-semibold text-green-700">
                                    Online
                                </span>
                            </div>

                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#19191C] text-sm font-bold text-white">
                                R
                            </div>
                        </div>
                    </header>

                    <div className="space-y-7 p-5 sm:p-8">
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
                                    Pantau menu, persediaan, dan aktivitas
                                    pengelolaan ramen dalam satu tempat.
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
                                        href="/products"
                                        className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-3 text-xs font-semibold text-white transition hover:bg-white/10"
                                    >
                                        Lihat Katalog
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

                        {/* STATISTICS */}
                        <section>
                            <div className="mb-4 flex items-center justify-between">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900">
                                        Ringkasan Bisnis
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Statistik data terkini dari database.
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                {cards.map((card) => (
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
                                                <Icon
                                                    name={card.icon}
                                                    size={20}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-5 text-3xl font-bold tracking-tight text-gray-900">
                                            {formatNumber(card.value)}
                                        </div>

                                        <p className="mt-2 text-[11px] text-gray-400">
                                            {card.note}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* ANALYTICS */}
                        <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                            {/* CATEGORY CHART */}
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
                                                Number(
                                                    category.products_count,
                                                ) || 0;
                                            const percentage = total
                                                ? Math.round(
                                                      (count / total) * 100,
                                                  )
                                                : 0;

                                            return (
                                                <div key={category.id}>
                                                    <div className="mb-2 flex items-center justify-between">
                                                        <span className="text-xs font-semibold text-gray-700">
                                                            {category.name}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {count} produk ·{" "}
                                                            {percentage}%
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

                            {/* INVENTORY */}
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

                        {/* LATEST PRODUCTS */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-6 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-sm font-bold text-gray-900">
                                        Produk Terbaru
                                    </h3>
                                    <p className="mt-1 text-xs text-gray-500">
                                        Daftar lima produk yang terakhir
                                        ditambahkan.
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
                                            <th className="px-6 py-4">
                                                Produk
                                            </th>
                                            <th className="px-6 py-4">
                                                Kategori
                                            </th>
                                            <th className="px-6 py-4">Harga</th>
                                            <th className="px-6 py-4">Stok</th>
                                            <th className="px-6 py-4">
                                                Status
                                            </th>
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
                                                                    alt={
                                                                        product.name
                                                                    }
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
                                                        {product.category
                                                            ?.name || "-"}
                                                    </td>

                                                    <td className="whitespace-nowrap px-6 py-4 text-xs font-semibold text-gray-800">
                                                        {formatRupiah(
                                                            product.price,
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4 text-xs font-semibold text-gray-700">
                                                        {formatNumber(
                                                            product.stock,
                                                        )}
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
                                                    Belum ada produk. Silakan
                                                    tambahkan produk terlebih
                                                    dahulu.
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
                                © {new Date().getFullYear()} RALING - Ramen
                                Keliling
                            </span>
                            <span>
                                Restaurant Management System · Version 1.0.0
                            </span>
                        </footer>
                    </div>
                </main>
            </div>
        </>
    );
}
