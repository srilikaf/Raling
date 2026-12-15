import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('categories.store'));
    };

    return (
        <>
            <Head title="Tambah Kategori - Raling" />

            <div className="min-h-screen bg-gray-100">
                <main className="mx-auto max-w-3xl p-8">
                    <div className="mb-8">
                        <Link href={route('categories.index')} className="text-red-800 hover:underline">
                            ← Kembali ke Kategori
                        </Link>
                        <h1 className="mt-4 text-3xl font-bold text-gray-800">
                            Tambah Kategori
                        </h1>
                        <p className="mt-2 text-gray-600">
                            Masukkan informasi kategori menu Raling.
                        </p>
                    </div>

                    <form onSubmit={submit} className="space-y-6 rounded-xl bg-white p-8 shadow">
                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Nama Kategori
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) => setData('name', e.target.value)}
                                placeholder="Contoh: Ramen Original"
                                className="w-full rounded-lg border-gray-300 focus:border-red-800 focus:ring-red-800"
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium text-gray-700">
                                Deskripsi
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                rows="4"
                                placeholder="Deskripsi kategori..."
                                className="w-full rounded-lg border-gray-300 focus:border-red-800 focus:ring-red-800"
                            />
                            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
                        </div>

                        <div className="flex justify-end gap-3">
                            <Link
                                href={route('categories.index')}
                                className="rounded-lg bg-gray-200 px-5 py-3 text-gray-700 hover:bg-gray-300"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-red-800 px-5 py-3 text-white hover:bg-red-900 disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Kategori'}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </>
    );
}
