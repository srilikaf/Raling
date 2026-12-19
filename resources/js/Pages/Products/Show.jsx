import React from "react";
import { Head, Link } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Show({ product }) {
    const formatRupiah = (value) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(value || 0);
    };

    const stockStatus = () => {
        if (product.stock === 0) {
            return {
                label: "Habis",
                style: "bg-red-50 text-red-600",
                dot: "bg-red-500",
            };
        }

        if (product.stock <= 5) {
            return {
                label: "Stok Menipis",
                style: "bg-amber-50 text-amber-600",
                dot: "bg-amber-500",
            };
        }

        return {
            label: "Stok Aman",
            style: "bg-green-50 text-green-700",
            dot: "bg-green-500",
        };
    };

    const stock = stockStatus();

    return (
        <AdminLayout
            title="Detail Produk"
            subtitle="Informasi lengkap produk RALING."
        >
            <Head title={`Detail ${product.name}`} />

            <div className="space-y-6">
                {/* Tombol Kembali */}
                <div>
                    <Link
                        href={route("products.index")}
                        className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                        <span>←</span>
                        Kembali ke Produk
                    </Link>
                </div>

                {/* Informasi Produk */}
                <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2 md:p-8">
                        {/* Foto Produk */}
                        <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-gray-50 p-6">
                            {product.image ? (
                                <img
                                    src={`/storage/${product.image}`}
                                    alt={product.name}
                                    className="max-h-[350px] w-full rounded-xl object-contain"
                                />
                            ) : (
                                <div className="text-center text-gray-400">
                                    <div className="mb-3 text-5xl">🍜</div>
                                    <p className="text-sm">
                                        Tidak ada foto produk
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Informasi */}
                        <div className="flex flex-col justify-center">
                            <div className="mb-4">
                                <span className="inline-flex rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-600">
                                    {product.category?.name || "Tanpa Kategori"}
                                </span>
                            </div>

                            <h2 className="text-2xl font-bold text-gray-800">
                                {product.name}
                            </h2>

                            <p className="mt-3 text-2xl font-bold text-[#842630]">
                                {formatRupiah(product.price)}
                            </p>

                            <div className="my-6 border-t border-gray-100" />

                            <h3 className="mb-2 text-sm font-bold text-gray-700">
                                Deskripsi Produk
                            </h3>

                            <p className="text-sm leading-7 text-gray-500">
                                {product.description ||
                                    "Belum ada deskripsi produk."}
                            </p>

                            <div className="my-6 border-t border-gray-100" />

                            <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-xl bg-gray-50 p-4">
                                    <p className="text-xs text-gray-400">
                                        Stok Produk
                                    </p>
                                    <p className="mt-2 text-xl font-bold text-gray-800">
                                        {product.stock}{" "}
                                        <span className="text-sm font-normal text-gray-400">
                                            unit
                                        </span>
                                    </p>
                                </div>

                                <div className="rounded-xl bg-gray-50 p-4">
                                    <p className="text-xs text-gray-400">
                                        Status Stok
                                    </p>
                                    <span
                                        className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${stock.style}`}
                                    >
                                        <span
                                            className={`h-2 w-2 rounded-full ${stock.dot}`}
                                        />
                                        {stock.label}
                                    </span>
                                </div>
                            </div>

                            <div className="mt-4 rounded-xl bg-gray-50 p-4">
                                <p className="text-xs text-gray-400">
                                    Ketersediaan Produk
                                </p>

                                <span
                                    className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                        product.is_available
                                            ? "bg-green-50 text-green-700"
                                            : "bg-red-50 text-red-600"
                                    }`}
                                >
                                    <span
                                        className={`h-2 w-2 rounded-full ${
                                            product.is_available
                                                ? "bg-green-500"
                                                : "bg-red-500"
                                        }`}
                                    />
                                    {product.is_available
                                        ? "Tersedia"
                                        : "Tidak Tersedia"}
                                </span>
                            </div>

                            {/* Tombol Edit */}
                            <div className="mt-7">
                                <Link
                                    href={`${route("products.index")}?edit=${product.id}`}
                                    className="inline-flex w-full items-center justify-center rounded-xl bg-[#842630] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6d1e27] md:w-auto"
                                >
                                    Edit Produk
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
