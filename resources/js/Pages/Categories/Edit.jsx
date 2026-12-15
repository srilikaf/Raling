
import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Edit({ category }) {
    const { data, setData, put, processing, errors } = useForm({
        name: category.name || "",
        description: category.description || "",
    });

    const submit = (e) => {
        e.preventDefault();

        put(route("categories.update", category.id), {
            preserveScroll: true,
        });
    };

    const inputClass = (field) =>
        `w-full rounded-xl border ${
            errors[field] ? "border-red-400" : "border-gray-200"
        } bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`;

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";
    const errorClass = "mt-1.5 text-xs text-red-600";

    return (
        <>
            <Head title="Edit Kategori - Raling" />

            <AdminLayout
                title="Edit Kategori"
                subtitle="Perbarui informasi kategori di katalog RALING."
            >
                <div className="space-y-6">
                    {/* PAGE INTRO */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                                <Link
                                    href={route("categories.index")}
                                    className="transition hover:text-[#842630]"
                                >
                                    Kategori
                                </Link>

                                <span>/</span>

                                <span className="font-semibold text-[#842630]">
                                    Edit Kategori
                                </span>
                            </div>

                            <h3 className="mt-2 text-xl font-bold text-[#19191C]">
                                Edit Kategori
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Perbarui informasi{" "}
                                <span className="font-semibold text-gray-700">
                                    {category.name}
                                </span>
                                .
                            </p>
                        </div>

                        <Link
                            href={route("categories.index")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-[#842630] hover:text-[#842630]"
                        >
                            <span>←</span>
                            Kembali ke Kategori
                        </Link>
                    </div>

                    <form
                        onSubmit={submit}
                        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
                    >
                        {/* MAIN FORM */}
                        <div className="space-y-6 xl:col-span-2">
                            {/* CATEGORY INFORMATION */}
                            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                                <div className="border-b border-gray-100 px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#842630]/10 text-lg text-[#842630]">
                                            ▦
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-bold text-[#19191C]">
                                                Informasi Kategori
                                            </h4>

                                            <p className="mt-1 text-xs text-gray-400">
                                                Informasi dasar kategori menu.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-5 p-6">
                                    {/* CATEGORY NAME */}
                                    <div>
                                        <label className={labelClass}>
                                            Nama Kategori{" "}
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
                                            placeholder="Contoh: Ramen Original"
                                            className={inputClass("name")}
                                        />

                                        {errors.name && (
                                            <p className={errorClass}>
                                                {errors.name}
                                            </p>
                                        )}
                                    </div>

                                    {/* DESCRIPTION */}
                                    <div>
                                        <label className={labelClass}>
                                            Deskripsi Kategori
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
                                            placeholder="Jelaskan kategori menu ramen..."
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
                        </div>

                        {/* SIDE FORM */}
                        <div className="space-y-6">
                            {/* CATEGORY PREVIEW */}
                            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                                <div className="border-b border-gray-100 px-6 py-5">
                                    <h4 className="text-sm font-bold text-[#19191C]">
                                        Preview Kategori
                                    </h4>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Pratinjau informasi kategori terbaru.
                                    </p>
                                </div>

                                <div className="p-6">
                                    <div className="flex min-h-[190px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 px-5 py-8 text-center">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl text-[#842630] shadow-sm">
                                            ▦
                                        </div>

                                        <h5 className="mt-4 text-sm font-bold text-gray-700">
                                            {data.name || "Nama Kategori"}
                                        </h5>

                                        <p className="mt-2 text-xs leading-relaxed text-gray-400">
                                            {data.description ||
                                                "Deskripsi kategori akan tampil di sini."}
                                        </p>
                                    </div>

                                    <div className="mt-4 rounded-xl border border-[#842630]/10 bg-[#842630]/5 p-3">
                                        <p className="text-xs leading-relaxed text-[#842630]">
                                            Preview akan berubah secara
                                            otomatis ketika informasi kategori
                                            diperbarui.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* INFORMATION */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h4 className="text-sm font-bold text-[#19191C]">
                                    Informasi
                                </h4>

                                <p className="mt-1 text-xs text-gray-400">
                                    Panduan pengelolaan kategori.
                                </p>

                                <div className="mt-5 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#842630]/10 text-xs font-bold text-[#842630]">
                                            1
                                        </span>

                                        <p className="text-xs leading-relaxed text-gray-500">
                                            Pastikan nama kategori mudah
                                            dipahami dan sesuai dengan menu
                                            ramen.
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#842630]/10 text-xs font-bold text-[#842630]">
                                            2
                                        </span>

                                        <p className="text-xs leading-relaxed text-gray-500">
                                            Perbarui deskripsi agar informasi
                                            kategori tetap relevan.
                                        </p>
                                    </div>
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
                                    href={route("categories.index")}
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
