import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Head, Link, usePage, router } from "@inertiajs/react";

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        dashboard: (
            <>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
            </>
        ),
        transaction: (
            <>
                <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
                <path d="M9 8h6M9 12h6" />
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
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        report: (
            <>
                <path d="M3 3v18h18" />
                <path d="M8 16v-5M13 16V8M18 16v-3" />
            </>
        ),
        expense: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M3 9h18M16 14h2" />
                <path d="M3 5l2-2h14" />
            </>
        ),
        settings: (
            <>
                <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
                <path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V4a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2.9Z" />
            </>
        ),
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        chevron: <path d="m6 9 6 6 6-6" />,
        logout: (
            <>
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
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
            className={`shrink-0 ${className}`}
        >
            {paths[name]}
        </svg>
    );
};

/*
|--------------------------------------------------------------------------
| ROLE DAN HAK AKSES MENU
|--------------------------------------------------------------------------
*/

const ROLE = {
    SUPER_ADMIN: "super_admin",
    ADMIN: "admin",
    KASIR: "kasir",
};

const roleLabels = {
    super_admin: "Super Admin",
    admin: "Admin",
    kasir: "Kasir",
};

const menuGroups = [
    {
        label: "Menu Utama",
        items: [
            {
                label: "Dashboard",
                href: "/dashboard",
                icon: "dashboard",
                roles: ["super_admin", "admin", "kasir"],
            },
        ],
    },
    {
        label: "Penjualan",
        items: [
            {
                label: "Transaksi",
                href: "/transactions",
                icon: "transaction",
                roles: ["super_admin", "admin", "kasir"],
            },
            {
                label: "Pengeluaran",
                href: "/expenses",
                icon: "expense",
                roles: ["super_admin", "admin"],
            },
            {
                label: "Laporan",
                href: "/reports",
                icon: "report",
                roles: ["super_admin", "admin"],
            },
        ],
    },
    {
        label: "Master Data",
        items: [
            {
                label: "Kategori",
                href: "/categories",
                icon: "category",
                roles: ["super_admin", "admin"],
            },
            {
                label: "Produk",
                href: "/products",
                icon: "product",
                roles: ["super_admin", "admin", "kasir"],
            },
            {
                label: "Pelanggan",
                href: "/customers",
                icon: "users",
                roles: ["super_admin", "admin"],
            },
        ],
    },
    {
        label: "Konfigurasi",
        items: [
            {
                label: "Pengaturan Toko",
                href: "/settings",
                icon: "settings",
                roles: ["super_admin", "admin"],
            },
        ],
    },
    {
        label: "Administrasi",
        items: [
            {
                label: "Manajemen User",
                href: "/users",
                icon: "users",
                roles: ["super_admin"],
            },
        ],
    },
];

/*
|--------------------------------------------------------------------------
| LOGOUT MODAL
|--------------------------------------------------------------------------
*/

const LogoutModal = ({ show, loading, onCancel, onConfirm }) => {
    const [rendered, setRendered] = useState(show);
    const [entered, setEntered] = useState(false);

    useEffect(() => {
        if (show) {
            setRendered(true);
            const id = requestAnimationFrame(() => setEntered(true));
            return () => cancelAnimationFrame(id);
        }

        setEntered(false);
        const timer = setTimeout(() => setRendered(false), 200);
        return () => clearTimeout(timer);
    }, [show]);

    useEffect(() => {
        if (!show) return;

        const onKey = (e) => e.key === "Escape" && !loading && onCancel();

        document.addEventListener("keydown", onKey);

        return () => document.removeEventListener("keydown", onKey);
    }, [show, loading, onCancel]);

    if (!rendered) return null;

    return createPortal(
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#19191C]/60 p-4 backdrop-blur-sm transition-opacity duration-200 ${
                entered ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => !loading && onCancel()}
        >
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className={`w-full max-w-sm overflow-hidden rounded-3xl bg-white p-7 text-center shadow-2xl transition-all duration-200 ${
                    entered
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-3 scale-95 opacity-0"
                }`}
            >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                    <Icon name="logout" size={26} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#19191C]">
                    Keluar dari Akun?
                </h3>

                <p className="mt-1.5 text-sm text-gray-500">
                    Kamu akan keluar dari sistem RALING dan perlu login kembali
                    untuk melanjutkan.
                </p>

                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        Batal
                    </button>

                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Icon name="logout" size={16} />
                        {loading ? "Keluar..." : "Ya, Keluar"}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
};

/*
|--------------------------------------------------------------------------
| NAVIGATION ITEM
|--------------------------------------------------------------------------
*/

const NavItem = ({ href, icon, children, active, onClick }) => (
    <Link
        href={href}
        onClick={onClick}
        className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all ${
            active
                ? "bg-[#842630] text-white shadow-lg shadow-black/10"
                : "text-gray-400 hover:bg-white/10 hover:text-white"
        }`}
    >
        <Icon name={icon} size={18} />
        {children}
    </Link>
);

/*
|--------------------------------------------------------------------------
| ADMIN LAYOUT
|--------------------------------------------------------------------------
*/

export default function AdminLayout({ title, subtitle, children }) {
    const { url, props } = usePage();

    const [mobileMenu, setMobileMenu] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    useEffect(() => {
        if (!profileOpen) return;

        const close = () => setProfileOpen(false);
        const onKey = (e) => e.key === "Escape" && close();

        document.addEventListener("click", close);
        document.addEventListener("keydown", onKey);

        return () => {
            document.removeEventListener("click", close);
            document.removeEventListener("keydown", onKey);
        };
    }, [profileOpen]);

    /*
    |--------------------------------------------------------------------------
    | INFORMASI PENGGUNA
    |--------------------------------------------------------------------------
    */

    const user = props.auth?.user;

    const userName = user?.name || "Pengguna";

    const userRole = String(user?.role || "")
        .toLowerCase()
        .trim()
        .replace(/[\s-]+/g, "_");

    const roleLabel = roleLabels[userRole] || "Pengguna";

    const initial = userName.charAt(0).toUpperCase();

    /*
    |--------------------------------------------------------------------------
    | FILTER MENU BERDASARKAN ROLE
    |--------------------------------------------------------------------------
    */

    const visibleMenuGroups = menuGroups
        .map((group) => ({
            ...group,
            items: group.items.filter((item) => item.roles.includes(userRole)),
        }))
        .filter((group) => group.items.length > 0);

    /*
    |--------------------------------------------------------------------------
    | TANGGAL
    |--------------------------------------------------------------------------
    */

    const today = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());

    /*
    |--------------------------------------------------------------------------
    | ACTIVE MENU
    |--------------------------------------------------------------------------
    */

    const isActive = (href) => {
        const path = url.split("?")[0];

        if (href === "/dashboard") return path === href;

        return path === href || path.startsWith(href + "/");
    };

    const closeMobileMenu = () => setMobileMenu(false);

    /*
    |--------------------------------------------------------------------------
    | LOGOUT
    |--------------------------------------------------------------------------
    */

    const handleLogout = () => {
        setLoggingOut(true);

        router.post(
            route("logout"),
            {},
            {
                onFinish: () => {
                    setLoggingOut(false);
                    setLogoutOpen(false);
                },
            },
        );
    };

    /*
    |--------------------------------------------------------------------------
    | SIDEBAR
    |--------------------------------------------------------------------------
    */

    const sidebar = (
        <div className="flex h-full flex-col bg-[#19191C] text-white">
            {/* LOGO */}
            <div className="shrink-0 border-b border-white/10 px-5 py-5">
                <Link
                    href="/dashboard"
                    aria-label="RALING - Ramen Keliling"
                    className="flex items-center gap-3.5"
                >
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg shadow-black/20">
                        <img
                            src="/images/logo-raling.png"
                            alt="Logo RALING"
                            className="h-full w-full object-contain"
                        />
                    </div>

                    <div className="min-w-0">
                        <h1 className="text-xl font-black leading-none tracking-[0.14em] text-white">
                            RALING
                        </h1>

                        <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                            Ramen Keliling
                        </p>
                    </div>
                </Link>
            </div>

            {/* MENU PER ROLE */}
            <div
                className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 py-5
                    [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]
                    [&::-webkit-scrollbar]:w-1.5
                    [&::-webkit-scrollbar-track]:bg-transparent
                    [&::-webkit-scrollbar-thumb]:rounded-full
                    [&::-webkit-scrollbar-thumb]:bg-white/15"
            >
                {visibleMenuGroups.map((group) => (
                    <div key={group.label}>
                        <p className="mb-2 px-4 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                            {group.label}
                        </p>

                        <nav className="space-y-1">
                            {group.items.map((item) => (
                                <NavItem
                                    key={item.href}
                                    href={item.href}
                                    icon={item.icon}
                                    active={isActive(item.href)}
                                    onClick={closeMobileMenu}
                                >
                                    {item.label}
                                </NavItem>
                            ))}
                        </nav>
                    </div>
                ))}
            </div>

            {/* SYSTEM STATUS */}
            <div className="shrink-0 p-3">
                <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-green-400" />

                        <span className="text-xs font-semibold text-gray-200">
                            Sistem Berjalan
                        </span>
                    </div>

                    <p className="mt-1.5 text-[11px] text-gray-500">
                        RALING Management System · v1.0.0
                    </p>
                </div>
            </div>
        </div>
    );

    /*
    |--------------------------------------------------------------------------
    | RENDER
    |--------------------------------------------------------------------------
    */

    return (
        <>
            <Head title={`${title} - RALING`} />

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
                            onClick={closeMobileMenu}
                            className="absolute inset-0 bg-black/60"
                        />

                        <aside className="relative h-full w-[280px] shadow-2xl">
                            <button
                                onClick={closeMobileMenu}
                                className="absolute right-3 top-4 z-10 rounded-lg bg-white/10 p-2 text-white"
                                aria-label="Tutup sidebar"
                            >
                                <Icon name="close" />
                            </button>

                            {sidebar}
                        </aside>
                    </div>
                )}

                {/* MAIN CONTENT */}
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
                                    {title}
                                </h2>

                                <p className="hidden text-xs text-gray-500 sm:block">
                                    {subtitle}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-5">
                            {/* TANGGAL */}
                            <div className="hidden items-center gap-2 text-sm text-gray-500 lg:flex">
                                <Icon name="calendar" size={17} />
                                {today}
                            </div>

                            {/* STATUS ONLINE */}
                            <div className="hidden items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2 sm:flex">
                                <span className="h-2 w-2 rounded-full bg-green-500" />

                                <span className="text-xs font-semibold text-green-700">
                                    Online
                                </span>
                            </div>

                            {/* PROFIL PENGGUNA */}
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setProfileOpen((open) => !open);
                                    }}
                                    aria-haspopup="menu"
                                    aria-expanded={profileOpen}
                                    className="flex items-center gap-3 rounded-2xl py-1 pl-1 pr-2 transition hover:bg-gray-100"
                                >
                                    <span
                                        title={userName}
                                        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#19191C] text-sm font-bold text-white"
                                    >
                                        {initial}
                                    </span>

                                    <span className="hidden text-left xl:block">
                                        <span className="block text-xs font-bold text-gray-800">
                                            {userName}
                                        </span>

                                        <span className="block text-[10px] text-gray-500">
                                            {roleLabel}
                                        </span>
                                    </span>

                                    <Icon
                                        name="chevron"
                                        size={16}
                                        className="text-gray-400"
                                    />
                                </button>

                                {/* DROPDOWN PROFIL */}
                                {profileOpen && (
                                    <div
                                        role="menu"
                                        onClick={(e) => e.stopPropagation()}
                                        className="absolute right-0 top-full z-30 mt-2 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl"
                                    >
                                        <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-4">
                                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#19191C] text-sm font-bold text-white">
                                                {initial}
                                            </span>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-[#19191C]">
                                                    {userName}
                                                </p>

                                                <p className="truncate text-xs text-gray-400">
                                                    {roleLabel}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="p-2">
                                            <button
                                                type="button"
                                                role="menuitem"
                                                onClick={() => {
                                                    setProfileOpen(false);
                                                    setLogoutOpen(true);
                                                }}
                                                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                                            >
                                                <Icon name="logout" size={17} />
                                                Keluar
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* PAGE CONTENT */}
                    <div className="space-y-7 p-5 sm:p-8">{children}</div>
                </main>
            </div>

            {/* LOGOUT MODAL */}
            <LogoutModal
                show={logoutOpen}
                loading={loggingOut}
                onCancel={() => setLogoutOpen(false)}
                onConfirm={handleLogout}
            />
        </>
    );
}
