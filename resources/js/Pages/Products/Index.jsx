import React from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Index({ products = [] }) {
    const deleteProduct = (id) => {
        if (confirm("Apakah kamu yakin ingin menghapus produk ini?")) {
            router.delete(route("products.destroy", id));
        }
    };

    const formatRupiah = (price) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(price || 0);

    // STATUS STOK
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
            className: "bg-green-50 text-green-700",
            dot: "bg-green-500",
        };
    };

    // RINGKASAN STOK
    const totalProducts = products.length;

    const outOfStock = products.filter(
        (product) => Number(product.stock) === 0,
    ).length;

    const lowStock = products.filter(
        (product) => Number(product.stock) > 0 && Number(product.stock) <= 5,
    ).length;

    const safeStock = products.filter(
        (product) => Number(product.stock) > 5,
    ).length;

    return (
        <>
            <Head title="Data Produk - Raling" />

            <AdminLayout
                title="Data Produk"
                subtitle="Kelola seluruh menu ramen RALING."
            >
                <div className="space-y-7">
                    {/* PAGE HEADER */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h3 className="text-xl font-bold text-[#19191C]">
                                Daftar Produk
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Informasi produk, harga, stok, dan ketersediaan
                                menu.
                            </p>
                        </div>

                        <Link
                            href={route("products.create")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <span className="text-lg">+</span>
                            Tambah Produk
                        </Link>
                    </div>

                    {/* STOCK SUMMARY */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Total Produk
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-[#19191C]">
                                    {totalProducts}
                                </h3>

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630]/10 text-xl text-[#842630]">
                                    ♨
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Stok Aman
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-green-600">
                                    {safeStock}
                                </h3>

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-xl text-green-600">
                                    ✓
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Stok Menipis
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-amber-600">
                                    {lowStock}
                                </h3>

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-600">
                                    !
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <p className="text-xs font-semibold text-gray-400">
                                Stok Habis
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                                <h3 className="text-2xl font-bold text-red-600">
                                    {outOfStock}
                                </h3>

                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-xl text-red-600">
                                    ×
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* LOW STOCK ALERT */}
                    {outOfStock + lowStock > 0 && (
                        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg text-amber-700">
                                !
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

                    {/* PRODUCT TABLE */}
                    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                        {/* TABLE HEADER */}
                        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-6 py-5 sm:flex-row sm:items-center">
                            <div>
                                <h4 className="font-bold text-[#19191C]">
                                    Semua Produk
                                </h4>

                                <p className="mt-1 text-xs text-gray-500">
                                    Data menu yang terdaftar di sistem RALING.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-semibold text-[#842630]">
                                {products.length} Produk
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1000px] text-left">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-[#FAFAFA]">
                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            No
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Foto
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Nama Produk
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Kategori
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Harga
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Stok
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Status Stok
                                        </th>

                                        <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Ketersediaan
                                        </th>

                                        <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-gray-500">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {products.length > 0 ? (
                                        products.map((product, index) => {
                                            const stockStatus = getStockStatus(
                                                product.stock,
                                            );

                                            return (
                                                <tr
                                                    key={product.id}
                                                    className="transition hover:bg-gray-50/80"
                                                >
                                                    <td className="px-6 py-4 text-sm text-gray-500">
                                                        {index + 1}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {product.image ? (
                                                            <img
                                                                src={`/storage/${product.image}`}
                                                                alt={
                                                                    product.name
                                                                }
                                                                className="h-14 w-14 rounded-xl border border-gray-100 object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gray-100 text-[10px] font-medium text-gray-400">
                                                                No Image
                                                            </div>
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-semibold text-[#19191C]">
                                                            {product.name}
                                                        </p>
                                                    </td>

                                                    <td className="px-6 py-5">
                                                        <span className="inline-flex w-fit whitespace-nowrap items-center rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600">
                                                            {product.category
                                                                ?.name || "-"}
                                                        </span>
                                                    </td>

                                                    <td className="px-6 py-4 text-sm font-semibold text-[#19191C]">
                                                        {formatRupiah(
                                                            product.price,
                                                        )}
                                                    </td>

                                                    {/* STOCK */}
                                                    <td className="px-6 py-4">
                                                        <span className="text-sm font-bold text-[#19191C]">
                                                            {product.stock}
                                                        </span>
                                                        <span className="ml-1 text-xs text-gray-400">
                                                            unit
                                                        </span>
                                                    </td>

                                                    {/* STOCK STATUS */}
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${stockStatus.className}`}
                                                        >
                                                            <span
                                                                className={`h-1.5 w-1.5 rounded-full ${stockStatus.dot}`}
                                                            />
                                                            {stockStatus.label}
                                                        </span>
                                                    </td>

                                                    {/* AVAILABILITY */}
                                                    <td className="px-6 py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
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
                                                                : "Tidak Tersedia"}
                                                        </span>
                                                    </td>

                                                    {/* ACTIONS */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Link
                                                                href={route(
                                                                    "products.edit",
                                                                    product.id,
                                                                )}
                                                                className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100"
                                                            >
                                                                Edit
                                                            </Link>

                                                            {/* <Link
                                                                href={route(
                                                                    "products.show",
                                                                    product.id,
                                                                )}
                                                                className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                                                            >
                                                                Detail
                                                            </Link> */}

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteProduct(
                                                                        product.id,
                                                                    )
                                                                }
                                                                className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                                                            >
                                                                Hapus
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
                                                className="px-6 py-16 text-center"
                                            >
                                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-2xl text-gray-400">
                                                    ♨
                                                </div>

                                                <h4 className="mt-4 font-semibold text-[#19191C]">
                                                    Belum Ada Produk
                                                </h4>

                                                <p className="mt-1 text-sm text-gray-500">
                                                    Silakan tambahkan produk
                                                    baru untuk mulai mengelola
                                                    menu.
                                                </p>

                                                <Link
                                                    href={route(
                                                        "products.create",
                                                    )}
                                                    className="mt-5 inline-flex rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                                >
                                                    + Tambah Produk
                                                </Link>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* TABLE FOOTER */}
                        <div className="border-t border-gray-100 px-6 py-4">
                            <p className="text-xs text-gray-400">
                                Menampilkan {products.length} produk.
                            </p>
                        </div>
                    </div>
                </div>
            </AdminLayout>
        </>
    );
}
