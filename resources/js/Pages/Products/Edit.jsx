import React, { useEffect, useRef, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const formatRupiah = (value) => {
    if (value === "" || value === null || Number.isNaN(Number(value))) {
        return null;
    }
    return "Rp " + Number(value).toLocaleString("id-ID");
};

export default function Edit({ product, categories = [] }) {
    const { data, setData, post, processing, errors } = useForm({
        category_id: product.category_id ?? "",
        name: product.name || "",
        description: product.description || "",
        price: product.price ?? "",
        stock: product.stock ?? 0,
        image: null,
        is_available: Boolean(product.is_available),
        _method: "put",
    });

    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // bersihkan object URL lama saat preview berganti / halaman ditutup
    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

    const currentImage = product.image ? `/storage/${product.image}` : null;
    const displayedImage = imagePreview || currentImage;

    const handleImageChange = (e) => {
        const file = e.target.files[0] || null;
        setData("image", file);
        setImagePreview(file ? URL.createObjectURL(file) : null);
    };

    const cancelNewImage = () => {
        setData("image", null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const submit = (e) => {
        e.preventDefault();

        post(route("products.update", product.id), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const inputClass = (field) =>
        `w-full rounded-xl border ${
            errors[field] ? "border-red-400" : "border-gray-200"
        } bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`;

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";
    const errorClass = "mt-1.5 text-xs text-red-600";

    const priceLabel = formatRupiah(data.price);

    return (
        <>
            <Head title="Edit Produk - Raling" />

            <AdminLayout
                title="Edit Produk"
                subtitle="Perbarui informasi menu di katalog RALING."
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
                                    Edit Produk
                                </span>
                            </div>

                            <h3 className="mt-2 text-xl font-bold text-[#19191C]">
                                Edit Produk
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Perbarui informasi{" "}
                                <span className="font-semibold text-gray-700">
                                    {product.name}
                                </span>
                                .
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
                                            <span className="text-red-500">
                                                *
                                            </span>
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
                                            <p className={errorClass}>
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Kategori{" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>

                                        <select
                                            value={data.category_id}
                                            onChange={(e) =>
                                                setData(
                                                    "category_id",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass(
                                                "category_id",
                                            )}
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
                                            <p className={errorClass}>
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
                                            <p className={errorClass}>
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
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-sm font-bold text-amber-700">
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
                                            Harga Produk{" "}
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </label>

                                        <div className="relative">
                                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                min="0"
                                                inputMode="numeric"
                                                value={data.price}
                                                onChange={(e) =>
                                                    setData(
                                                        "price",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="25000"
                                                className={`${inputClass("price")} pl-11`}
                                            />
                                        </div>

                                        {priceLabel && !errors.price && (
                                            <p className="mt-1.5 text-xs text-gray-400">
                                                {priceLabel}
                                            </p>
                                        )}

                                        {errors.price && (
                                            <p className={errorClass}>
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
                                            inputMode="numeric"
                                            value={data.stock}
                                            onChange={(e) =>
                                                setData("stock", e.target.value)
                                            }
                                            placeholder="0"
                                            className={inputClass("stock")}
                                        />

                                        {errors.stock && (
                                            <p className={errorClass}>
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
                                        Kosongkan jika tidak ingin mengganti
                                        foto.
                                    </p>
                                </div>

                                <div className="p-6">
                                    <div className="relative flex min-h-[190px] items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-gray-50">
                                        {displayedImage ? (
                                            <>
                                                <img
                                                    src={displayedImage}
                                                    alt={
                                                        imagePreview
                                                            ? "Preview foto baru"
                                                            : product.name
                                                    }
                                                    className="h-48 w-full object-cover"
                                                />

                                                <span
                                                    className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur ${
                                                        imagePreview
                                                            ? "bg-[#842630]/90"
                                                            : "bg-[#19191C]/70"
                                                    }`}
                                                >
                                                    {imagePreview
                                                        ? "Foto Baru"
                                                        : "Foto Saat Ini"}
                                                </span>

                                                {imagePreview && (
                                                    <button
                                                        type="button"
                                                        onClick={cancelNewImage}
                                                        aria-label="Batalkan foto baru"
                                                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#19191C]/70 text-white backdrop-blur transition hover:bg-[#842630]"
                                                    >
                                                        <svg
                                                            viewBox="0 0 24 24"
                                                            className="h-4 w-4"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                        >
                                                            <path d="M6 6l12 12M18 6L6 18" />
                                                        </svg>
                                                    </button>
                                                )}
                                            </>
                                        ) : (
                                            <div className="px-5 py-8 text-center">
                                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-gray-400 shadow-sm">
                                                    ▧
                                                </div>
                                                <p className="mt-3 text-sm font-semibold text-gray-600">
                                                    Belum Ada Foto
                                                </p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    Unggah foto untuk menu ini.
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    <label className="mt-4 block cursor-pointer">
                                        <span className="flex items-center justify-center gap-2 rounded-xl border border-[#842630]/20 bg-[#842630]/5 px-4 py-3 text-sm font-semibold text-[#842630] transition hover:bg-[#842630]/10">
                                            {currentImage || data.image
                                                ? "Ganti Foto"
                                                : "Pilih Foto Produk"}
                                        </span>

                                        <input
                                            ref={fileInputRef}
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

                                <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
                                    <div>
                                        <p className="text-sm font-semibold text-gray-700">
                                            Produk Tersedia
                                        </p>
                                        <span
                                            className={`mt-1.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                data.is_available
                                                    ? "bg-green-50 text-green-700"
                                                    : "bg-red-50 text-red-700"
                                            }`}
                                        >
                                            <span
                                                className={`h-1.5 w-1.5 rounded-full ${
                                                    data.is_available
                                                        ? "bg-green-500"
                                                        : "bg-red-500"
                                                }`}
                                            />
                                            {data.is_available
                                                ? "Tersedia"
                                                : "Tidak Tersedia"}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={data.is_available}
                                        onClick={() =>
                                            setData(
                                                "is_available",
                                                !data.is_available,
                                            )
                                        }
                                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                                            data.is_available
                                                ? "bg-green-500"
                                                : "bg-gray-300"
                                        }`}
                                    >
                                        <span
                                            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                                data.is_available
                                                    ? "translate-x-5"
                                                    : "translate-x-0"
                                            }`}
                                        />
                                    </button>
                                </div>
                            </section>

                            {/* ACTIONS */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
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
        </>
    );
}
