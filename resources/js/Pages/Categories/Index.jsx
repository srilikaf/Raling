import React, { useEffect, useMemo, useState } from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";
import CategoryFormModal from "@/Components/Categories/CategoryFormModal";

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        category: (
            <>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 9h8M8 13h8M8 17h5" />
            </>
        ),
        box: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="M3 8v8l9 5 9-5V8M12 13v8" />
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
        check: <path d="m5 12 5 5 9-10" />,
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

const thClass =
    "px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500";

export default function Index({ categories = [] }) {
    const { flash } = usePage().props;

    const [search, setSearch] = useState("");

    // modal: { open, category }  (category = null -> tambah)
    const [modal, setModal] = useState({ open: false, category: null });

    const openCreate = () => setModal({ open: true, category: null });
    const openEdit = (category) => setModal({ open: true, category });
    const closeModal = () =>
        setModal((current) => ({ ...current, open: false }));

    // Buka modal otomatis dari link lain:
    //   /categories?create=1  -> modal tambah
    //   /categories?edit=3    -> modal edit kategori id 3
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const editId = params.get("edit");

        if (params.get("create") === "1") {
            openCreate();
        } else if (editId) {
            const target = categories.find(
                (category) => String(category.id) === String(editId),
            );

            if (target) openEdit(target);
        } else {
            return;
        }

        window.history.replaceState({}, "", window.location.pathname);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const deleteCategory = (category) => {
        if (
            confirm(
                `Apakah kamu yakin ingin menghapus kategori "${category.name}"?`,
            )
        ) {
            router.delete(route("categories.destroy", category.id), {
                preserveScroll: true,
            });
        }
    };

    const totalProducts = categories.reduce(
        (total, category) => total + Number(category.products_count || 0),
        0,
    );

    const filteredCategories = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return categories;

        return categories.filter(
            (category) =>
                String(category.name || "")
                    .toLowerCase()
                    .includes(keyword) ||
                String(category.description || "")
                    .toLowerCase()
                    .includes(keyword),
        );
    }, [categories, search]);

    return (
        <AdminLayout
            title="Data Kategori"
            subtitle="Kelola kategori menu ramen RALING"
        >
            <Head title="Data Kategori - Raling" />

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
                            Kategori
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Kategori
                    </button>
                </div>

                {/* Flash message */}
                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                            <Icon name="check" size={15} />
                        </span>
                        {flash.success}
                    </div>
                )}

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <StatCard
                        title="Total Kategori"
                        value={categories.length}
                        description="Kategori menu terdaftar"
                        icon="category"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Total Produk dalam Kategori"
                        value={totalProducts}
                        description="Akumulasi seluruh produk"
                        icon="box"
                        tone="bg-blue-50 text-blue-600"
                    />
                </div>

                {/* Tabel */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-3">
                            <div>
                                <h2 className="font-bold text-[#19191C]">
                                    Semua Kategori
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Informasi kategori menu yang terdaftar di
                                    sistem RALING.
                                </p>
                            </div>

                            <span className="hidden w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630] sm:inline-flex">
                                {filteredCategories.length} Kategori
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
                                placeholder="Cari kategori..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10 sm:w-72"
                            />
                        </div>
                    </div>

                    {filteredCategories.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[#FAFAFA]">
                                    <tr>
                                        <th className={`${thClass} w-16`}>
                                            No
                                        </th>
                                        <th className={thClass}>
                                            Nama Kategori
                                        </th>
                                        <th className={thClass}>Deskripsi</th>
                                        <th className={thClass}>
                                            Jumlah Produk
                                        </th>
                                        <th
                                            className={`${thClass} text-center`}
                                        >
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredCategories.map(
                                        (category, index) => (
                                            <tr
                                                key={category.id}
                                                className="transition hover:bg-gray-50/60"
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {index + 1}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-[#19191C]">
                                                        {category.name}
                                                    </p>
                                                </td>

                                                <td className="max-w-[280px] px-6 py-4">
                                                    <p
                                                        className="line-clamp-2 text-sm leading-relaxed text-gray-500"
                                                        title={
                                                            category.description ||
                                                            ""
                                                        }
                                                    >
                                                        {category.description || (
                                                            <span className="italic text-gray-400">
                                                                Belum ada
                                                                deskripsi
                                                            </span>
                                                        )}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#842630]/10 px-3 py-1 text-xs font-bold text-[#842630]">
                                                        {category.products_count ||
                                                            0}
                                                        <span className="font-semibold">
                                                            Produk
                                                        </span>
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openEdit(
                                                                    category,
                                                                )
                                                            }
                                                            title="Edit"
                                                            aria-label={`Edit ${category.name}`}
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
                                                                deleteCategory(
                                                                    category,
                                                                )
                                                            }
                                                            title="Hapus"
                                                            aria-label={`Hapus ${category.name}`}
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
                                        ),
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-6 py-14 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                <Icon name="category" size={24} />
                            </div>

                            {categories.length === 0 ? (
                                <>
                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                        Belum Ada Kategori
                                    </h4>
                                    <p className="mt-1 text-xs text-gray-400">
                                        Belum ada kategori yang terdaftar.
                                        Silakan tambahkan kategori pertama.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={openCreate}
                                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                    >
                                        <Icon name="plus" size={16} />
                                        Tambah Kategori
                                    </button>
                                </>
                            ) : (
                                <>
                                    <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                        Kategori Tidak Ditemukan
                                    </h4>
                                    <p className="mt-1 text-xs text-gray-400">
                                        Coba gunakan kata kunci lain.
                                    </p>
                                </>
                            )}
                        </div>
                    )}

                    <div className="border-t border-gray-100 px-6 py-4">
                        <p className="text-xs text-gray-400">
                            Menampilkan {filteredCategories.length} dari{" "}
                            {categories.length} kategori.
                        </p>
                    </div>
                </section>
            </div>

            {/* MODAL TAMBAH / EDIT */}
            <CategoryFormModal
                show={modal.open}
                onClose={closeModal}
                category={modal.category}
            />
        </AdminLayout>
    );
}
