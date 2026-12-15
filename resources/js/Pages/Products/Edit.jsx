import React from "react";
import { Head, Link, useForm } from "@inertiajs/react";

export default function Edit({ product, categories }) {
    const { data, setData, post, processing, errors } = useForm({
        category_id: product.category_id,
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        stock: product.stock ?? 0,
        image: null,
        is_available: Boolean(product.is_available),
        _method: "put",
    });

    const submit = (e) => {
        e.preventDefault();

        post(route("products.update", product.id), {
            forceFormData: true,
        });
    };

    return (
        <>
            <Head title="Edit Produk - Raling" />

            <div className="min-h-screen bg-gray-100">
                <main className="mx-auto max-w-3xl p-8">
                    <Link
                        href={route("products.index")}
                        className="text-red-800 hover:underline"
                    >
                        ← Kembali ke Produk
                    </Link>

                    <h1 className="mb-8 mt-4 text-3xl font-bold text-gray-800">
                        Edit Produk
                    </h1>

                    <form
                        onSubmit={submit}
                        encType="multipart/form-data"
                        className="space-y-5 rounded-xl bg-white p-8 shadow"
                    >
                        <div>
                            <label className="mb-2 block font-medium">
                                Nama Produk
                            </label>
                            <input
                                type="text"
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                className="w-full rounded-lg border-gray-300"
                            />
                            {errors.name && (
                                <p className="text-sm text-red-600">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Kategori
                            </label>
                            <select
                                value={data.category_id}
                                onChange={(e) =>
                                    setData("category_id", e.target.value)
                                }
                                className="w-full rounded-lg border-gray-300"
                            >
                                <option value="">Pilih Kategori</option>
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
                                <p className="text-sm text-red-600">
                                    {errors.category_id}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Deskripsi
                            </label>
                            <textarea
                                value={data.description}
                                onChange={(e) =>
                                    setData("description", e.target.value)
                                }
                                rows="4"
                                className="w-full rounded-lg border-gray-300"
                            />
                            {errors.description && (
                                <p className="text-sm text-red-600">
                                    {errors.description}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="mb-2 block font-medium">
                                    Harga (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.price}
                                    onChange={(e) =>
                                        setData("price", e.target.value)
                                    }
                                    className="w-full rounded-lg border-gray-300"
                                />
                                {errors.price && (
                                    <p className="text-sm text-red-600">
                                        {errors.price}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block font-medium">
                                    Stok
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data.stock}
                                    onChange={(e) =>
                                        setData("stock", e.target.value)
                                    }
                                    className="w-full rounded-lg border-gray-300"
                                />
                                {errors.stock && (
                                    <p className="text-sm text-red-600">
                                        {errors.stock}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block font-medium">
                                Foto Produk Baru (Opsional)
                            </label>

                            {product.image && (
                                <div className="mb-3">
                                    <p className="mb-2 text-sm text-gray-500">
                                        Foto saat ini:
                                    </p>
                                    <img
                                        src={`/storage/${product.image}`}
                                        alt={product.name}
                                        className="h-32 w-32 rounded-lg object-cover"
                                    />
                                </div>
                            )}

                            <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) =>
                                    setData("image", e.target.files[0] || null)
                                }
                                className="w-full rounded-lg border border-gray-300 p-2"
                            />

                            <p className="mt-1 text-xs text-gray-500">
                                JPG, PNG, atau WEBP. Maksimal 2 MB.
                            </p>
                            {errors.image && (
                                <p className="text-sm text-red-600">
                                    {errors.image}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={data.is_available}
                                    onChange={(e) =>
                                        setData(
                                            "is_available",
                                            e.target.checked,
                                        )
                                    }
                                    className="rounded border-gray-300 text-red-800"
                                />
                                <span className="font-medium">
                                    Produk tersedia
                                </span>
                            </label>
                        </div>

                        <div className="flex justify-end gap-3">
                            <Link
                                href={route("products.index")}
                                className="rounded-lg bg-gray-200 px-5 py-3"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-red-800 px-5 py-3 text-white hover:bg-red-900 disabled:opacity-50"
                            >
                                {processing
                                    ? "Memperbarui..."
                                    : "Update Produk"}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </>
    );
}
