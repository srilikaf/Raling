import React, { useEffect, useMemo, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import ProductFormModal from "@/Components/Products/ProductFormModal";

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        box: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="M3 8v8l9 5 9-5V8M12 13v8" />
            </>
        ),
        check: <path d="m5 12 5 5 9-10" />,
        alert: (
            <>
                <path d="M12 3 2 20h20z" />
                <path d="M12 10v4M12 17h.01" />
            </>
        ),
        cancel: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="m15 9-6 6M9 9l6 6" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        edit: <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />,
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                <path d="M10 11v5m4-5v5" />
            </>
        ),
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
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

const Pill = ({ className, dot, children }) => (
    <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${className}`}
    >
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
        {children}
    </span>
);

const thClass =
    "px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500";

const formatRupiah = (price) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(price || 0);

const getStockStatus = (stock) => {
    const quantity = Number(stock) || 0;

    if (quantity === 0) {
        return {
            label: "Habis",
            className: "bg-red-50 text-red-700",
            dot: "bg-red-500",
        };
    }

    if (quantity <= 5) {
        return {
            label: "Stok Menipis",
            className: "bg-amber-50 text-amber-700",
            dot: "bg-amber-500",
        };
    }

    return {
        label: "Stok Aman",
        className: "bg-emerald-50 text-emerald-700",
        dot: "bg-emerald-500",
    };
};

export default function Index({ products = [], categories = [] }) {
    const [search, setSearch] = useState("");

    // modal: { open, product }  (product = null -> tambah)
    const [modal, setModal] = useState({ open: false, product: null });

    const openCreate = () => setModal({ open: true, product: null });
    const openEdit = (product) => setModal({ open: true, product });
    const closeModal = () =>
        setModal((current) => ({ ...current, open: false }));

    // Buka modal otomatis dari link lain:
    //   /products?create=1  -> modal tambah
    //   /products?edit=12   -> modal edit produk id 12
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const editId = params.get("edit");

        if (params.get("create") === "1") {
            openCreate();
        } else if (editId) {
            const target = products.find(
                (product) => String(product.id) === String(editId),
            );

            if (target) openEdit(target);
        } else {
            return;
        }

        window.history.replaceState({}, "", window.location.pathname);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const deleteProduct = (product) => {
        if (
            confirm(
                `Apakah kamu yakin ingin menghapus produk "${product.name}"?`,
            )
        ) {
            router.delete(route("products.destroy", product.id), {
                preserveScroll: true,
            });
        }
    };

    // RINGKASAN STOK
    const totalProducts = products.length;
    const outOfStock = products.filter((p) => Number(p.stock) === 0).length;
    const lowStock = products.filter(
        (p) => Number(p.stock) > 0 && Number(p.stock) <= 5,
    ).length;
    const safeStock = products.filter((p) => Number(p.stock) > 5).length;

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return products;

        return products.filter(
            (product) =>
                String(product.name || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(product.category?.name || "")
                    .toLowerCase()
                    .includes(keyword),
        );
    }, [products, search]);

    return (
        <AdminLayout
            title="Data Produk"
            subtitle="Kelola seluruh menu ramen RALING"
        >
            <Head title="Data Produk - Raling" />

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
                            Produk
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Produk
                    </button>
                </div>

                {/* Ringkasan stok */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Produk"
                        value={totalProducts}
                        description="Seluruh menu terdaftar"
                        icon="box"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Stok Aman"
                        value={safeStock}
                        description="Stok lebih dari 5 unit"
                        icon="check"
                        tone="bg-emerald-50 text-emerald-600"
                        valueClass="text-emerald-600"
                    />
                    <StatCard
                        title="Stok Menipis"
                        value={lowStock}
                        description="Stok 1–5 unit"
                        icon="alert"
                        tone="bg-amber-50 text-amber-600"
                        valueClass="text-amber-600"
                    />
                    <StatCard
                        title="Stok Habis"
                        value={outOfStock}
                        description="Perlu segera diisi ulang"
                        icon="cancel"
                        tone="bg-red-50 text-red-600"
                        valueClass="text-red-600"
                    />
                </div>

                {/* Peringatan stok */}
                {outOfStock + lowStock > 0 && (
                    <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                            <Icon name="alert" size={20} />
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-amber-800">
                                Perhatian Persediaan Produk
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-amber-700">
                                Terdapat {outOfStock + lowStock} produk yang
                                membutuhkan perhatian.{" "}
                                {outOfStock > 0 &&
                                    `${outOfStock} produk kehabisan stok. `}
                                {lowStock > 0 &&
                                    `${lowStock} produk memiliki stok 1–5 unit.`}
                            </p>
                        </div>
                    </div>
                )}

                {/* Tabel */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-3">
                            <div>
                                <h2 className="font-bold text-[#19191C]">
                                    Semua Produk
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Data menu yang terdaftar di sistem RALING.
                                </p>
                            </div>

                            <span className="hidden w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630] sm:inline-flex">
                                {filteredProducts.length} Produk
                            </span>
                        </div>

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
                                placeholder="Cari produk atau kategori..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10 sm:w-72"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px] text-left">
                            <thead className="bg-[#FAFAFA]">
                                <tr>
                                    <th className={thClass}>No</th>
                                    <th className={thClass}>Foto</th>
                                    <th className={thClass}>Nama Produk</th>
                                    <th className={thClass}>Kategori</th>
                                    <th className={thClass}>Harga</th>
                                    <th className={thClass}>Stok</th>
                                    <th className={thClass}>Status Stok</th>
                                    <th className={thClass}>Ketersediaan</th>
                                    <th className={`${thClass} text-center`}>
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {filteredProducts.length > 0 ? (
                                    filteredProducts.map((product, index) => {
                                        const stockStatus = getStockStatus(
                                            product.stock,
                                        );

                                        return (
                                            <tr
                                                key={product.id}
                                                className="transition hover:bg-gray-50/60"
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {index + 1}
                                                </td>

                                                <td className="px-6 py-4">
                                                    {product.image ? (
                                                        <img
                                                            src={`/storage/${product.image}`}
                                                            alt={product.name}
                                                            className="h-14 w-14 rounded-xl border border-gray-100 object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-gray-300">
                                                            <Icon
                                                                name="box"
                                                                size={22}
                                                            />
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-[#19191C]">
                                                        {product.name}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="inline-flex whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-600">
                                                        {product.category
                                                            ?.name || "-"}
                                                    </span>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-sm font-bold text-[#19191C]">
                                                    {formatRupiah(
                                                        product.price,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-bold text-[#19191C]">
                                                        {product.stock}
                                                    </span>
                                                    <span className="ml-1 text-xs text-gray-400">
                                                        unit
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Pill
                                                        className={
                                                            stockStatus.className
                                                        }
                                                        dot={stockStatus.dot}
                                                    >
                                                        {stockStatus.label}
                                                    </Pill>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <Pill
                                                        className={
                                                            product.is_available
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-red-50 text-red-700"
                                                        }
                                                        dot={
                                                            product.is_available
                                                                ? "bg-emerald-500"
                                                                : "bg-red-500"
                                                        }
                                                    >
                                                        {product.is_available
                                                            ? "Tersedia"
                                                            : "Tidak Tersedia"}
                                                    </Pill>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEdit(
                                                                    product,
                                                                )
                                                            }
                                                            title="Edit"
                                                            aria-label={`Edit ${product.name}`}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                                                        >
                                                            <Icon
                                                                name="edit"
                                                                size={16}
                                                            />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                deleteProduct(
                                                                    product,
                                                                )
                                                            }
                                                            title="Hapus"
                                                            aria-label={`Hapus ${product.name}`}
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100"
                                                        >
                                                            <Icon
                                                                name="trash"
                                                                size={16}
                                                            />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="px-6 py-14 text-center"
                                        >
                                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                                <Icon name="box" size={24} />
                                            </div>

                                            {products.length === 0 ? (
                                                <>
                                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                                        Belum Ada Produk
                                                    </h4>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Silakan tambahkan produk
                                                        baru untuk mulai
                                                        mengelola menu.
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={openCreate}
                                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                                    >
                                                        <Icon
                                                            name="plus"
                                                            size={16}
                                                        />
                                                        Tambah Produk
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                                        Produk Tidak Ditemukan
                                                    </h4>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        Coba gunakan kata kunci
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

                    <div className="border-t border-gray-100 px-6 py-4">
                        <p className="text-xs text-gray-400">
                            Menampilkan {filteredProducts.length} dari{" "}
                            {products.length} produk.
                        </p>
                    </div>
                </section>
            </div>

            {/* MODAL TAMBAH / EDIT */}
            <ProductFormModal
                show={modal.open}
                onClose={closeModal}
                product={modal.product}
                categories={categories}
            />
        </AdminLayout>
    );
}
