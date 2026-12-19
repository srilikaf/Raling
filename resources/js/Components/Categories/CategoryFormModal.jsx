import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useForm } from "@inertiajs/react";

/*
 * Modal Tambah / Edit Kategori
 *
 * Props:
 *  - show     : boolean, modal tampil atau tidak
 *  - onClose  : function, dipanggil saat modal ditutup
 *  - category : objek kategori untuk mode EDIT, atau null untuk mode TAMBAH
 */

const Icon = ({ name, size = 18, className = "" }) => {
    const paths = {
        category: (
            <>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M8 9h8M8 13h8M8 17h5" />
            </>
        ),
        tag: (
            <>
                <path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" />
                <circle cx="8" cy="8" r="1.2" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        check: <path d="m5 12 5 5 9-10" />,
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

const FieldError = ({ message }) =>
    message ? <p className="mt-1.5 text-xs text-red-600">{message}</p> : null;

const emptyForm = { name: "", description: "" };

export default function CategoryFormModal({ show, onClose, category = null }) {
    const isEdit = Boolean(category);

    const { data, setData, post, put, processing, errors, clearErrors } =
        useForm(emptyForm);

    const [rendered, setRendered] = useState(show);
    const [entered, setEntered] = useState(false);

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

    // isi form saat modal dibuka
    useEffect(() => {
        if (!show) return;

        clearErrors();

        setData(
            category
                ? {
                      name: category.name || "",
                      description: category.description || "",
                  }
                : emptyForm,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, category?.id]);

    const handleClose = () => {
        if (processing) return;
        onClose();
    };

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

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => onClose(),
        };

        if (isEdit) {
            put(route("categories.update", category.id), options);
        } else {
            post(route("categories.store"), options);
        }
    };

    if (!rendered) return null;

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
                aria-labelledby="category-modal-title"
                onClick={(e) => e.stopPropagation()}
                className={`my-auto w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-200 ${
                    entered
                        ? "translate-y-0 scale-100 opacity-100"
                        : "translate-y-3 scale-95 opacity-0"
                }`}
            >
                {/* HEADER */}
                <div className="flex items-start justify-between gap-3 border-b border-gray-100 px-7 py-6">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#842630]/10 text-[#842630]">
                            <Icon name="category" size={24} />
                        </div>

                        <div>
                            <h2
                                id="category-modal-title"
                                className="text-xl font-bold text-[#19191C]"
                            >
                                {isEdit ? "Edit Kategori" : "Tambah Kategori"}
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                {isEdit
                                    ? `Perbarui informasi ${category.name}.`
                                    : "Masukkan informasi kategori baru."}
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
                    <div className="space-y-5 px-7 py-6">
                        <div>
                            <label className={labelClass}>
                                Nama Kategori{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Icon
                                    name="tag"
                                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    placeholder="Contoh: Ramen Berkuah"
                                    className={inputClass("name", "pl-12 pr-4")}
                                    autoFocus
                                />
                            </div>
                            <FieldError message={errors.name} />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Deskripsi Kategori
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                rows="4"
                                placeholder="Jelaskan jenis menu dalam kategori ini (opsional)"
                                className={inputClass(
                                    "description",
                                    "resize-none px-4",
                                )}
                            />
                            <FieldError message={errors.description} />
                        </div>

                        <div className="rounded-2xl border border-[#842630]/10 bg-[#842630]/[0.04] p-4">
                            <p className="text-xs font-bold text-[#842630]">
                                Tips Penamaan
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-gray-500">
                                Gunakan nama singkat dan jelas, misalnya "Ramen
                                Berkuah", "Topping", atau "Minuman", agar mudah
                                dipilih saat menambah produk.
                            </p>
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
                                  : "Simpan Kategori"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}
