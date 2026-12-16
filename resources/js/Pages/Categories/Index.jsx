import React from "react";
import { Head, Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Index({ categories = [] }) {
    const { flash } = usePage().props;

    const totalProducts = categories.reduce(
        (total, category) => total + Number(category.products_count || 0),
        0,
    );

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

    return (
        <>
            <Head title="Data Kategori - Raling" />

            <AdminLayout
                title="Data Kategori"
                subtitle="Kelola kategori menu ramen RALING."
            >
                <div className="space-y-7">
                    {/* PAGE HEADER */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-xl font-bold text-[#19191C]">
                                Daftar Kategori
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Kelola dan pantau seluruh kategori menu RALING.
                            </p>
                        </div>

                        <Link
                            href={route("categories.create")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <span className="text-lg">+</span>
                            Tambah Kategori
                        </Link>
                    </div>

                    {/* FLASH MESSAGE */}
                    {flash?.success && (
                        <div className="flex items-center gap-3 rounded-xl border border-green-100 bg-green-50 px-5 py-4 text-sm font-medium text-green-700">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-100">
                                ✓
                            </span>
                            {flash.success}
                        </div>
                    )}

                    {/* STATISTICS */}
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        {/* TOTAL CATEGORY */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Total Kategori
                                    </p>

                                    <h3 className="mt-3 text-3xl font-bold text-[#19191C]">
                                        {categories.length}
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Kategori menu terdaftar
                                    </p>
                                </div>

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFF1F2] text-xl font-bold text-[#842630]">
                                    ▤
                                </div>
                            </div>
                        </div>

                        {/* TOTAL PRODUCTS */}
                        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        Total Produk dalam Kategori
                                    </p>

                                    <h3 className="mt-3 text-3xl font-bold text-[#842630]">
                                        {totalProducts}
                                    </h3>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Akumulasi seluruh produk
                                    </p>
                                </div>

                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-xl font-bold text-gray-700">
                                    ▣
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CATEGORY TABLE */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        {/* TABLE HEADER */}
                        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
                            <div>
                                <h4 className="font-bold text-[#19191C]">
                                    Semua Kategori
                                </h4>

                                <p className="mt-1 text-xs text-gray-500">
                                    Informasi kategori menu yang terdaftar di
                                    sistem RALING.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-semibold text-[#842630]">
                                {categories.length} Kategori
                            </span>
                        </div>

                        {/* TABLE CONTENT */}
                        {categories.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead>
                                        <tr className="border-b border-gray-100 bg-[#FAFAFA]">
                                            <th className="w-16 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                                No
                                            </th>

                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Nama Kategori
                                            </th>

                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Deskripsi
                                            </th>

                                            <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Jumlah Produk
                                            </th>

                                            <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {categories.map((category, index) => (
                                            <tr
                                                key={category.id}
                                                className="transition hover:bg-gray-50/80"
                                            >
                                                <td className="px-6 py-5 text-sm text-gray-400">
                                                    {index + 1}
                                                </td>

                                                <td className="px-6 py-5">
                                                    <p className="text-sm font-semibold text-[#19191C]">
                                                        {category.name}
                                                    </p>
                                                </td>

                                                <td className="max-w-[280px] px-6 py-5">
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

                                                <td className="px-6 py-5">
                                                    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#842630]">
                                                        {category.products_count ||
                                                            0}
                                                        <span>Produk</span>
                                                    </span>
                                                </td>

                                                {/* ACTIONS */}
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Link
                                                            href={route(
                                                                "categories.edit",
                                                                category.id,
                                                            )}
                                                            className="rounded-lg bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                deleteCategory(
                                                                    category,
                                                                )
                                                            }
                                                            className="rounded-lg bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            /* EMPTY STATE */
                            <div className="px-6 py-16 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF1F2] text-3xl text-[#842630]">
                                    ▤
                                </div>

                                <h4 className="mt-5 font-bold text-[#19191C]">
                                    Belum Ada Kategori
                                </h4>

                                <p className="mt-2 text-sm text-gray-500">
                                    Belum ada kategori yang terdaftar. Silakan
                                    tambahkan kategori pertama.
                                </p>

                                <Link
                                    href={route("categories.create")}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                >
                                    <span className="text-lg">+</span>
                                    Tambah Kategori
                                </Link>
                            </div>
                        )}

                        {/* TABLE FOOTER */}
                        <div className="border-t border-gray-100 px-6 py-4">
                            <p className="text-xs text-gray-400">
                                Menampilkan {categories.length} kategori.
                            </p>
                        </div>
                    </div>
                </div>
            </AdminLayout>
        </>
    );
}
