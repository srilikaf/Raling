import React, { useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";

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
        plus: (
            <>
                <path d="M12 5v14M5 12h14" />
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
        utensils: (
            <>
                <path d="M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 3v18M17 3c-3 3-3 8 0 10" />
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

export default function AdminLayout({ title, subtitle, children }) {
    const { url, props } = usePage();
    const [mobileMenu, setMobileMenu] = useState(false);

    const user = props.auth?.user;
    const userName = user?.name || "Admin";
    const initial = userName.charAt(0).toUpperCase();

    const today = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date());

    const isActive = (href) => {
        if (href === "/dashboard") return url === href;

        return url === href || url.startsWith(href + "/");
    };

    const closeMobileMenu = () => setMobileMenu(false);

    const sidebar = (
        <div className="flex h-full flex-col bg-[#19191C] text-white">
            {/* LOGO */}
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

            {/* WORKSPACE */}
            <div className="px-4 pt-8">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                    Workspace
                </p>

                <nav className="space-y-2">
                    <NavItem
                        href="/dashboard"
                        icon="dashboard"
                        active={isActive("/dashboard")}
                        onClick={closeMobileMenu}
                    >
                        Dashboard
                    </NavItem>

                    <NavItem
                        href="/categories"
                        icon="category"
                        active={isActive("/categories")}
                        onClick={closeMobileMenu}
                    >
                        Kategori
                    </NavItem>

                    <NavItem
                        href="/products"
                        icon="product"
                        active={isActive("/products")}
                        onClick={closeMobileMenu}
                    >
                        Produk
                    </NavItem>
                </nav>
            </div>

            {/* QUICK ACCESS */}
            <div className="mt-9 px-4">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                    Quick Access
                </p>

                <nav className="space-y-2">
                    <NavItem
                        href="/categories/create"
                        icon="plus"
                        active={false}
                        onClick={closeMobileMenu}
                    >
                        Tambah Kategori
                    </NavItem>

                    <NavItem
                        href="/products/create"
                        icon="plus"
                        active={false}
                        onClick={closeMobileMenu}
                    >
                        Tambah Produk
                    </NavItem>
                </nav>
            </div>

            {/* SYSTEM STATUS */}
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

                            <div
                                title={userName}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#19191C] text-sm font-bold text-white"
                            >
                                {initial}
                            </div>
                        </div>
                    </header>

                    {/* PAGE CONTENT */}
                    <div className="space-y-7 p-5 sm:p-8">{children}</div>
                </main>
            </div>
        </>
    );
}
