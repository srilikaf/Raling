import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "@inertiajs/react";

/*
 * Modal Tambah / Edit Produk
 *
 * Props:
 *  - show       : boolean, modal tampil atau tidak
 *  - onClose    : function, dipanggil saat modal ditutup
 *  - product    : objek produk untuk mode EDIT, atau null untuk mode TAMBAH
 *  - categories : array [{ id, name }]
 */

const Icon = ({ name, size = 18, className = "" }) => {
    const paths = {
        box: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="M3 8v8l9 5 9-5V8M12 13v8" />
            </>
        ),
        tag: (
            <>
                <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
                <circle cx="8" cy="8" r="1.2" />
            </>
        ),
        stock: (
            <>
                <path d="M3 7h18v13H3z" />
                <path d="M8 7V4h8v3M9 12h6" />
            </>
        ),
        image: (
            <>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="1.6" />
                <path d="m21 16-5-5-8 8" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        check: <path d="m5 12 5 5 9-10" />,
        chevron: <path d="m6 9 6 6 6-6" />,
        upload: (
            <>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m17 8-5-5-5 5M12 3v12" />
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

const formatRupiah = (value) => {
    if (value === "" || value === null || Number.isNaN(Number(value))) {
        return null;
    }

    return "Rp " + Number(value).toLocaleString("id-ID");
};

const FieldError = ({ message }) =>
    message ? <p className="mt-1.5 text-xs text-red-600">{message}</p> : null;

const emptyForm = {
    category_id: "",
    name: "",
    description: "",
    price: "",
    stock: 0,
    image: null,
    is_available: true,
};

export default function ProductFormModal({
    show,
    onClose,
    product = null,
    categories = [],
}) {
    const isEdit = Boolean(product);

    const { data, setData, post, processing, errors, clearErrors, transform } =
        useForm(emptyForm);

    const [rendered, setRendered] = useState(show);
    const [entered, setEntered] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const fileInputRef = useRef(null);

    // method spoofing: Laravel membaca PUT lewat field _method saat ada file
    transform((formData) =>
        isEdit ? { ...formData, _method: "put" } : formData,
    );

    // animasi masuk / keluar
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

    // isi form saat modal dibuka (tambah = kosong, edit = data produk)
    useEffect(() => {
        if (!show) return;

        clearErrors();
        setImagePreview(null);

        if (fileInputRef.current) fileInputRef.current.value = "";

        if (product) {
            setData({
                category_id: product.category_id ?? "",
                name: product.name || "",
                description: product.description || "",
                price: product.price ?? "",
                stock: product.stock ?? 0,
                image: null,
                is_available: Boolean(product.is_available),
            });
        } else {
            setData(emptyForm);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, product?.id]);

    // bersihkan object URL lama
    useEffect(() => {
        return () => {
            if (imagePreview) URL.revokeObjectURL(imagePreview);
        };
    }, [imagePreview]);

    // Esc untuk menutup + kunci scroll halaman
    useEffect(() => {
        if (!show) return;

        const onKey = (e) => e.key === "Escape" && handleClose();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, processing]);

    const handleClose = () => {
        if (processing) return;
        onClose();
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0] || null;

        setData("image", file);
        setImagePreview(file ? URL.createObjectURL(file) : null);
    };

    const removeNewImage = () => {
        setData("image", null);
        setImagePreview(null);

        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const submit = (e) => {
        e.preventDefault();

        const url = isEdit
            ? route("products.update", product.id)
            : route("products.store");

        post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    if (!rendered) return null;

    const currentImage = product?.image ? `/storage/${product.image}` : null;
    const displayedImage = imagePreview || currentImage;
    const priceLabel = formatRupiah(data.price);

    const inputClass = (field, extra = "") =>
        `w-full rounded-xl border ${
            errors[field] ? "border-red-400" : "border-gray-200"
        } bg-white py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10 ${extra}`;

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

    return createPortal(
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#19191C]/60 p-4 backdrop-blur-sm transition-opacity duration-200 ${
                entered ? "opacity-100" : "opacity-0"
            }`}
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="product-modal-title"
                onClick={(e) => e.stopPropagation()}
                className={`my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-200 ${
                    entered
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-3 scale-95 opacity-0"
                }`}
            >
                {/* HEADER */}
                <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-7 py-6">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#842630]/10 text-[#842630]">
                            <Icon name="box" size={24} />
                        </div>

                        <div>
                            <h2
                                id="product-modal-title"
                                className="text-xl font-bold text-[#19191C]"
                            >
                                {isEdit ? "Edit Produk" : "Tambah Produk"}
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                {isEdit
                                    ? `Perbarui informasi ${product.name}.`
                                    : "Masukkan informasi menu baru."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Tutup"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>

                <form onSubmit={submit}>
                    <div className="max-h-[calc(100vh-16rem)] space-y-5 overflow-y-auto px-7 py-6">
                        {/* Nama */}
                        <div>
                            <label className={labelClass}>
                                Nama Produk{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Icon
                                    name="box"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    placeholder="Contoh: Ramen Spicy Chicken"
                                    className={inputClass("name", "pl-12 pr-4")}
                                    autoFocus
                                />
                            </div>
                            <FieldError message={errors.name} />
                        </div>

                        {/* Kategori */}
                        <div>
                            <label className={labelClass}>
                                Kategori <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Icon
                                    name="tag"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <select
                                    value={data.category_id}
                                    onChange={(e) =>
                                        setData("category_id", e.target.value)
                                    }
                                    className={inputClass(
                                        "category_id",
                                        "cursor-pointer appearance-none bg-none pl-12 pr-10",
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
                                <Icon
                                    name="chevron"
                                    size={16}
                                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                            </div>
                            <FieldError message={errors.category_id} />
                        </div>

                        {/* Harga + stok */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Harga Produk{" "}
                                    <span className="text-red-500">*</span>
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
                                            setData("price", e.target.value)
                                        }
                                        placeholder="25000"
                                        className={inputClass(
                                            "price",
                                            "pl-12 pr-4",
                                        )}
                                    />
                                </div>
                                {priceLabel && !errors.price && (
                                    <p className="mt-1.5 text-xs font-semibold text-[#842630]">
                                        {priceLabel}
                                    </p>
                                )}
                                <FieldError message={errors.price} />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Jumlah Stok
                                </label>
                                <div className="relative">
                                    <Icon
                                        name="stock"
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        inputMode="numeric"
                                        value={data.stock}
                                        onChange={(e) =>
                                            setData("stock", e.target.value)
                                        }
                                        placeholder="0"
                                        className={inputClass(
                                            "stock",
                                            "pl-12 pr-4",
                                        )}
                                    />
                                </div>
                                <FieldError message={errors.stock} />
                            </div>
                        </div>

                        {/* Deskripsi */}
                        <div>
                            <label className={labelClass}>
                                Deskripsi Produk
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                rows="3"
                                placeholder="Jelaskan bahan, rasa, atau keunikan menu ramen..."
                                className={inputClass(
                                    "description",
                                    "resize-none px-4",
                                )}
                            />
                            <FieldError message={errors.description} />
                        </div>

                        {/* Foto */}
                        <div>
                            <label className={labelClass}>Foto Produk</label>

                            <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-[#FAFAFA] p-4">
                                <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-200 bg-white text-gray-300">
                                    {displayedImage ? (
                                        <img
                                            src={displayedImage}
                                            alt={
                                                imagePreview
                                                    ? "Preview foto baru"
                                                    : product?.name
                                            }
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <Icon name="image" size={28} />
                                    )}

                                    {displayedImage && (
                                        <span
                                            className={`absolute inset-x-0 bottom-0 py-0.5 text-center text-[9px] font-bold uppercase tracking-wider text-white ${
                                                imagePreview
                                                    ? "bg-[#842630]/90"
                                                    : "bg-[#19191C]/70"
                                            }`}
                                        >
                                            {imagePreview ? "Baru" : "Saat ini"}
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap gap-2">
                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#842630]/20 bg-[#842630]/5 px-4 py-2.5 text-sm font-semibold text-[#842630] transition hover:bg-[#842630]/10">
                                            <Icon name="upload" size={16} />
                                            {displayedImage
                                                ? "Ganti Foto"
                                                : "Pilih Foto"}
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </label>

                                        {imagePreview && (
                                            <button
                                                type="button"
                                                onClick={removeNewImage}
                                                className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                            >
                                                Batalkan
                                            </button>
                                        )}
                                    </div>

                                    <p className="mt-2 text-[11px] leading-relaxed text-gray-400">
                                        {isEdit
                                            ? "Kosongkan jika tidak ingin mengganti foto. "
                                            : ""}
                                        Format JPG, PNG, atau WEBP, maksimal 2
                                        MB.
                                    </p>

                                    {data.image && (
                                        <p className="mt-1 truncate text-xs text-gray-500">
                                            {data.image.name}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <FieldError message={errors.image} />
                        </div>

                        {/* Ketersediaan */}
                        <div className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-[#FAFAFA] p-4">
                            <div>
                                <p className="text-sm font-semibold text-gray-700">
                                    Produk Tersedia
                                </p>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Aktifkan jika menu siap dijual.
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={data.is_available}
                                onClick={() =>
                                    setData("is_available", !data.is_available)
                                }
                                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                                    data.is_available
                                        ? "bg-emerald-500"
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
                    </div>

                    {/* FOOTER */}
                    <div className="mx-7 flex flex-col-reverse justify-end gap-3 border-t border-gray-100 py-5 sm:flex-row">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={processing}
                            className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Icon name="check" size={17} />
                            {processing
                                ? "Menyimpan..."
                                : isEdit
                                  ? "Simpan Perubahan"
                                  : "Simpan Produk"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
