import React, { useState } from "react";
import { Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Create({ categories = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        category_id: "",
        name: "",
        description: "",
        price: "",
        stock: 0,
        image: null,
        is_available: true,
    });

    const [imagePreview, setImagePreview] = useState(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0] || null;

        setData("image", file);

        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }

        setImagePreview(file ? URL.createObjectURL(file) : null);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("products.store"));
    };

    const inputClass = (field) =>
        `w-full rounded-xl border ${
            errors[field] ? "border-red-400" : "border-gray-200"
        } bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`;

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

    return (
        <AdminLayout
            title="Tambah Produk"
            subtitle="Tambahkan menu baru ke dalam katalog RALING."
        >
            <div className="space-y-6">
                {/* PAGE INTRO */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-xs text-gray-400">
                            <Link
                                href={route("products.index")}
                                className="transition hover:text-[#842630]"
                            >
                                Produk
                            </Link>
                            <span>/</span>
                            <span className="font-semibold text-[#842630]">
                                Tambah Produk
                            </span>
                        </div>

                        <h3 className="mt-2 text-xl font-bold text-[#19191C]">
                            Tambahkan Produk Baru
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Lengkapi informasi produk ramen yang ingin
                            ditambahkan.
                        </p>
                    </div>

                    <Link
                        href={route("products.index")}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-[#842630] hover:text-[#842630]"
                    >
                        <span>←</span>
                        Kembali ke Produk
                    </Link>
                </div>

                <form
                    onSubmit={submit}
                    encType="multipart/form-data"
                    className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
                >
                    {/* MAIN FORM */}
                    <div className="space-y-6 xl:col-span-2">
                        {/* PRODUCT INFORMATION */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#842630]/10 text-lg text-[#842630]">
                                        ♨
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-[#19191C]">
                                            Informasi Produk
                                        </h4>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Informasi dasar menu ramen.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5 p-6">
                                <div>
                                    <label className={labelClass}>
                                        Nama Produk{" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        placeholder="Contoh: Ramen Spicy Chicken"
                                        className={inputClass("name")}
                                    />

                                    {errors.name && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Kategori{" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <select
                                        value={data.category_id}
                                        onChange={(e) =>
                                            setData(
                                                "category_id",
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass("category_id")}
                                    >
                                        <option value="">
                                            Pilih kategori produk
                                        </option>

                                        {categories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>

                                    {errors.category_id && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.category_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Deskripsi Produk
                                    </label>

                                    <textarea
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        rows="5"
                                        placeholder="Jelaskan bahan, rasa, atau keunikan menu ramen..."
                                        className={`${inputClass("description")} resize-y`}
                                    />

                                    {errors.description && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        {/* PRICE AND STOCK */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-6 py-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-lg text-amber-700">
                                        Rp
                                    </div>
                                    <div>
                                        <h4 className="text-sm font-bold text-[#19191C]">
                                            Harga & Persediaan
                                        </h4>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Atur harga jual dan jumlah stok
                                            produk.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">
                                <div>
                                    <label className={labelClass}>
                                        Harga Produk (Rp){" "}
                                        <span className="text-red-500">*</span>
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={data.price}
                                        onChange={(e) =>
                                            setData("price", e.target.value)
                                        }
                                        placeholder="Contoh: 25000"
                                        className={inputClass("price")}
                                    />

                                    {errors.price && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.price}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Jumlah Stok
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={data.stock}
                                        onChange={(e) =>
                                            setData("stock", e.target.value)
                                        }
                                        placeholder="0"
                                        className={inputClass("stock")}
                                    />

                                    {errors.stock && (
                                        <p className="mt-1.5 text-xs text-red-600">
                                            {errors.stock}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* SIDE FORM */}
                    <div className="space-y-6">
                        {/* PRODUCT IMAGE */}
                        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                            <div className="border-b border-gray-100 px-6 py-5">
                                <h4 className="text-sm font-bold text-[#19191C]">
                                    Foto Produk
                                </h4>
                                <p className="mt-1 text-xs text-gray-400">
                                    Unggah gambar menu ramen.
                                </p>
                            </div>

                            <div className="p-6">
                                <div className="flex min-h-[190px] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-gray-50">
                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt="Preview produk"
                                            className="h-48 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="px-5 py-8 text-center">
                                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-gray-400 shadow-sm">
                                                ▧
                                            </div>
                                            <p className="mt-3 text-sm font-semibold text-gray-600">
                                                Preview Foto Produk
                                            </p>
                                            <p className="mt-1 text-xs text-gray-400">
                                                Gambar akan tampil di sini.
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <label className="mt-4 block cursor-pointer">
                                    <span className="flex items-center justify-center gap-2 rounded-xl border border-[#842630]/20 bg-[#842630]/5 px-4 py-3 text-sm font-semibold text-[#842630] transition hover:bg-[#842630]/10">
                                        Pilih Foto Produk
                                    </span>

                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>

                                <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-400">
                                    Format JPG, PNG, atau WEBP.
                                    <br />
                                    Maksimal ukuran file 2 MB.
                                </p>

                                {data.image && (
                                    <p className="mt-2 break-all text-center text-xs text-gray-500">
                                        {data.image.name}
                                    </p>
                                )}

                                {errors.image && (
                                    <p className="mt-2 text-center text-xs text-red-600">
                                        {errors.image}
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* AVAILABILITY */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                            <h4 className="text-sm font-bold text-[#19191C]">
                                Status Produk
                            </h4>

                            <p className="mt-1 text-xs text-gray-400">
                                Tentukan apakah menu siap dijual.
                            </p>

                            <label className="mt-5 flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
                                <div>
                                    <p className="text-sm font-semibold text-gray-700">
                                        Produk Tersedia
                                    </p>
                                    <p className="mt-1 text-xs text-gray-400">
                                        Aktifkan jika menu siap dijual.
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={data.is_available}
                                    onChange={(e) =>
                                        setData(
                                            "is_available",
                                            e.target.checked,
                                        )
                                    }
                                    className="h-5 w-5 rounded border-gray-300 text-[#842630] accent-[#842630] focus:ring-[#842630]"
                                />
                            </label>
                        </section>

                        {/* ACTIONS */}
                        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? "Menyimpan..." : "Simpan Produk"}
                            </button>

                            <Link
                                href={route("products.index")}
                                className="mt-3 flex w-full items-center justify-center rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                Batal
                            </Link>
                        </section>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
