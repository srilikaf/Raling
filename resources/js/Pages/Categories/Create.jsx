import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        description: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("categories.store"));
    };

    const inputClass = (field) =>
        `w-full rounded-xl border ${
            errors[field]
                ? "border-red-400 bg-red-50/30"
                : "border-gray-200 bg-white"
        } px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`;

    const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

    return (
        <>
            <Head title="Tambah Kategori - Raling" />

            <AdminLayout
                title="Tambah Kategori"
                subtitle="Tambahkan kategori baru ke dalam katalog RALING."
            >
                <div className="space-y-7">
                    {/* PAGE HEADER */}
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
                                    Tambah Kategori
                                </span>
                            </div>

                            <h3 className="mt-2 text-xl font-bold text-[#19191C]">
                                Tambahkan Kategori Baru
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Lengkapi informasi kategori menu RALING.
                            </p>
                        </div>

                        <Link
                            href={route("categories.index")}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:border-[#842630] hover:text-[#842630]"
                        >
                            <span>←</span>
                            Kembali
                        </Link>
                    </div>

                    {/* FORM */}
                    <form
                        onSubmit={submit}
                        className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3"
                    >
                        {/* MAIN FORM */}
                        <div className="space-y-6 xl:col-span-2">
                            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                                {/* SECTION HEADER */}
                                <div className="border-b border-gray-100 px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630]/10 text-xl text-[#842630]">
                                            ▦
                                        </div>

                                        <div>
                                            <h4 className="text-sm font-bold text-[#19191C]">
                                                Informasi Kategori
                                            </h4>

                                            <p className="mt-1 text-xs text-gray-400">
                                                Informasi dasar kategori menu
                                                RALING.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* FORM INPUTS */}
                                <div className="space-y-6 p-6">
                                    {/* NAME */}
                                    <div>
                                        <label className={labelClass}>
                                            Nama Kategori
                                            <span className="ml-1 text-red-500">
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
                                            <p className="mt-2 text-xs font-medium text-red-600">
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
                                            rows={5}
                                            placeholder="Jelaskan kategori menu ramen..."
                                            className={`${inputClass("description")} resize-y leading-relaxed`}
                                        />

                                        {errors.description && (
                                            <p className="mt-2 text-xs font-medium text-red-600">
                                                {errors.description}
                                            </p>
                                        )}

                                        <p className="mt-2 text-xs text-gray-400">
                                            Deskripsi bersifat opsional.
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* RIGHT SIDEBAR */}
                        <div className="space-y-6">
                            {/* PREVIEW */}
                            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                                <div className="border-b border-gray-100 px-6 py-5">
                                    <h4 className="text-sm font-bold text-[#19191C]">
                                        Preview Kategori
                                    </h4>

                                    <p className="mt-1 text-xs text-gray-400">
                                        Tampilan informasi kategori.
                                    </p>
                                </div>

                                <div className="p-6">
                                    <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-[#FAFAFA] px-5 py-8 text-center">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#842630]/10 text-2xl text-[#842630]">
                                            ▦
                                        </div>

                                        <h5 className="mt-4 break-words text-base font-bold text-[#19191C]">
                                            {data.name.trim() ||
                                                "Nama Kategori"}
                                        </h5>

                                        <p className="mt-2 break-words text-xs leading-relaxed text-gray-500">
                                            {data.description.trim() ||
                                                "Deskripsi kategori akan tampil di sini."}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* GUIDELINES */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                                <h4 className="text-sm font-bold text-[#19191C]">
                                    Panduan Pengisian
                                </h4>

                                <p className="mt-1 text-xs text-gray-400">
                                    Tips membuat kategori yang baik.
                                </p>

                                <div className="mt-5 space-y-4">
                                    <div className="flex items-start gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#842630]/10 text-xs font-bold text-[#842630]">
                                            1
                                        </span>

                                        <p className="text-xs leading-relaxed text-gray-500">
                                            Gunakan nama kategori yang singkat,
                                            jelas, dan mudah dipahami.
                                        </p>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#842630]/10 text-xs font-bold text-[#842630]">
                                            2
                                        </span>

                                        <p className="text-xs leading-relaxed text-gray-500">
                                            Tambahkan deskripsi untuk
                                            menjelaskan isi kategori menu.
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* ACTION */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {processing ? (
                                        "Menyimpan..."
                                    ) : (
                                        <>
                                            <span>✓</span>
                                            Simpan Kategori
                                        </>
                                    )}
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
