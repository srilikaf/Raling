import React from "react";
import { Link, router, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Index({ categories = [] }) {
    const { flash } = usePage().props;

    const totalProducts = categories.reduce(
        (total, category) => total + Number(category.products_count || 0),
        0,
    );

    const deleteCategory = (id) => {
        if (confirm("Apakah kamu yakin ingin menghapus kategori ini?")) {
            router.delete(`/categories/${id}`);
        }
    };

    return (
        <AdminLayout
            title="Manajemen Kategori"
            subtitle="Kelola kategori menu ramen RALING."
        >
            {/* Page Heading */}
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#842630]">
                        Workspace / Kategori
                    </p>

                    <h3 className="mt-2 text-xl font-bold text-[#19191C]">
                        Data Kategori
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                        Kelola seluruh kategori menu RALING.
                    </p>
                </div>

                <Link
                    href="/categories/create"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#681D25]"
                >
                    <span className="text-lg">+</span>
                    Tambah Kategori
                </Link>
            </div>

            {/* Flash Message */}
            {flash?.success && (
                <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-5 py-4 text-sm font-medium text-green-700">
                    {flash.success}
                </div>
            )}

            {/* Statistics */}
            <div className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Total Kategori
                        </p>

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF1F2] text-xl text-[#842630]">
                            ▤
                        </div>
                    </div>

                    <h3 className="mt-4 text-3xl font-bold text-[#19191C]">
                        {categories.length}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                        Kategori menu terdaftar
                    </p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-500">
                            Total Produk dalam Kategori
                        </p>

                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-xl text-gray-800">
                            ▣
                        </div>
                    </div>

                    <h3 className="mt-4 text-3xl font-bold text-[#842630]">
                        {totalProducts}
                    </h3>

                    <p className="mt-1 text-xs text-gray-400">
                        Akumulasi seluruh produk
                    </p>
                </div>
            </div>

            {/* Category Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="font-bold text-[#19191C]">
                            Daftar Kategori
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                            Informasi kategori menu ramen RALING.
                        </p>
                    </div>

                    <span className="w-fit rounded-lg bg-[#FFF1F2] px-3 py-2 text-xs font-semibold text-[#842630]">
                        {categories.length} Kategori
                    </span>
                </div>

                {categories.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[700px] text-left text-sm">
                            <thead className="bg-[#F8F8F9] text-xs uppercase tracking-wider text-gray-500">
                                <tr>
                                    <th className="px-6 py-4">No</th>
                                    <th className="px-6 py-4">Nama Kategori</th>
                                    <th className="px-6 py-4">Deskripsi</th>
                                    <th className="px-6 py-4">Jumlah Produk</th>
                                    <th className="px-6 py-4 text-center">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {categories.map((category, index) => (
                                    <tr
                                        key={category.id}
                                        className="transition hover:bg-gray-50"
                                    >
                                        <td className="px-6 py-5 text-gray-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="font-semibold text-[#19191C]">
                                                {category.name}
                                            </span>
                                        </td>

                                        <td className="max-w-xs px-6 py-5 text-gray-500">
                                            {category.description || "-"}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="inline-flex rounded-lg bg-[#FFF1F2] px-3 py-1.5 text-xs font-semibold text-[#842630]">
                                                {category.products_count || 0}{" "}
                                                Produk
                                            </span>
                                        </td>

                                        <td className="px-6 py-5">
                                            <div className="flex justify-center gap-2">
                                                <Link
                                                    href={`/categories/${category.id}/edit`}
                                                    className="rounded-lg bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-200"
                                                >
                                                    Edit
                                                </Link>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deleteCategory(
                                                            category.id,
                                                        )
                                                    }
                                                    className="rounded-lg bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-200"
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
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF1F2] text-3xl text-[#842630]">
                            ▤
                        </div>

                        <h3 className="mt-5 font-bold text-[#19191C]">
                            Belum Ada Kategori
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Tambahkan kategori pertama untuk menu RALING.
                        </p>

                        <Link
                            href="/categories/create"
                            className="mt-5 inline-flex items-center rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#681D25]"
                        >
                            + Tambah Kategori
                        </Link>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
