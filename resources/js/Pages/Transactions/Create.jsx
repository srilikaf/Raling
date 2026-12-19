import React, { useMemo, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

const paymentMethods = [
    { value: "cash", label: "Tunai", desc: "Bayar langsung di tempat" },
    {
        value: "transfer",
        label: "Transfer Bank",
        desc: "Transfer ke rekening outlet",
    },
    { value: "qris", label: "QRIS", desc: "Scan kode QR" },
];

function Icon({ name, className = "h-5 w-5" }) {
    const common = {
        className,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
    };

    switch (name) {
        case "user":
            return (
                <svg {...common}>
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
                </svg>
            );
        case "bowl":
            return (
                <svg {...common}>
                    <path d="M3 11h18a9 9 0 0 1-18 0Z" />
                    <path d="M8 21h8" />
                    <path d="M8 7c0-1.5 1-1.5 1-3M12 7c0-1.5 1-1.5 1-3M16 7c0-1.5 1-1.5 1-3" />
                </svg>
            );
        case "cart":
            return (
                <svg {...common}>
                    <circle cx="9" cy="20" r="1.5" />
                    <circle cx="18" cy="20" r="1.5" />
                    <path d="M3 4h2l2.4 11h11l2-8H6.2" />
                </svg>
            );
        case "wallet":
            return (
                <svg {...common}>
                    <path d="M4 7a2 2 0 0 1 2-2h12v4" />
                    <rect x="3" y="7" width="18" height="13" rx="2" />
                    <path d="M16 13.5h2" />
                </svg>
            );
        case "search":
            return (
                <svg {...common}>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                </svg>
            );
        case "plus":
            return (
                <svg {...common}>
                    <path d="M12 5v14M5 12h14" />
                </svg>
            );
        case "minus":
            return (
                <svg {...common}>
                    <path d="M5 12h14" />
                </svg>
            );
        case "trash":
            return (
                <svg {...common}>
                    <path d="M4 7h16M10 11v6M14 11v6" />
                    <path d="M6 7l1 13h10l1-13M9 7V4h6v3" />
                </svg>
            );
        case "back":
            return (
                <svg {...common}>
                    <path d="m15 18-6-6 6-6" />
                </svg>
            );
        default:
            return null;
    }
}

function SectionHeader({ icon, title, desc, tone = "maroon", right }) {
    const tones = {
        maroon: "bg-[#842630]/10 text-[#842630]",
        green: "bg-emerald-50 text-emerald-600",
    };

    return (
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
                >
                    <Icon name={icon} />
                </div>
                <div>
                    <h2 className="font-bold text-[#19191C]">{title}</h2>
                    <p className="mt-0.5 text-xs text-gray-400">{desc}</p>
                </div>
            </div>
            {right}
        </div>
    );
}

export default function Create({ products = [], customers = [] }) {
    const [search, setSearch] = useState("");
    const [customerSearch, setCustomerSearch] = useState("");
    const [showCustomerResults, setShowCustomerResults] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        customer_id: null,
        customer_name: "",
        customer_phone: "",
        payment_method: "cash",
        notes: "",
        items: [],
    });

    const formatRupiah = (value) =>
        new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
        }).format(value || 0);

    const selectedProducts = useMemo(() => {
        return data.items
            .map((item) => {
                const product = products.find(
                    (p) => Number(p.id) === Number(item.product_id),
                );

                return {
                    ...item,
                    product,
                    subtotal: Number(product?.price || 0) * item.quantity,
                };
            })
            .filter((item) => item.product);
    }, [data.items, products]);

    const totalPrice = selectedProducts.reduce(
        (total, item) => total + item.subtotal,
        0,
    );
    const totalItems = data.items.reduce(
        (total, item) => total + item.quantity,
        0,
    );

    const filteredProducts = products.filter((product) =>
        product.name.toLowerCase().includes(search.toLowerCase()),
    );

    // Pencarian pelanggan berdasarkan nama atau nomor telepon.
    const filteredCustomers = customers.filter((customer) => {
        const keyword = customerSearch.trim().toLowerCase();
        const name = String(customer.name || "").toLowerCase();
        const phone = String(customer.phone || "").toLowerCase();

        return name.includes(keyword) || phone.includes(keyword);
    });

    const selectCustomer = (customer) => {
        setData({
            ...data,
            customer_id: customer.id,
            customer_name: customer.name || "",
            customer_phone: customer.phone || "",
        });
        setCustomerSearch("");
        setShowCustomerResults(false);
    };

    const clearCustomer = () => {
        setData({
            ...data,
            customer_id: null,
            customer_name: "",
            customer_phone: "",
        });
        setCustomerSearch("");
        setShowCustomerResults(false);
    };

    const getQty = (productId) =>
        data.items.find((i) => Number(i.product_id) === Number(productId))
            ?.quantity || 0;

    const addProduct = (product) => {
        const existing = data.items.find(
            (item) => Number(item.product_id) === Number(product.id),
        );

        if (existing) {
            if (existing.quantity >= product.stock) return;

            setData(
                "items",
                data.items.map((item) =>
                    Number(item.product_id) === Number(product.id)
                        ? { ...item, quantity: item.quantity + 1 }
                        : item,
                ),
            );
        } else {
            setData("items", [
                ...data.items,
                { product_id: product.id, quantity: 1 },
            ]);
        }
    };

    const removeProduct = (productId) => {
        setData(
            "items",
            data.items.filter(
                (item) => Number(item.product_id) !== Number(productId),
            ),
        );
    };

    const updateQuantity = (productId, quantity) => {
        const product = products.find(
            (item) => Number(item.id) === Number(productId),
        );

        if (!product) return;

        if (quantity <= 0) {
            removeProduct(productId);
            return;
        }

        if (quantity > product.stock) return;

        setData(
            "items",
            data.items.map((item) =>
                Number(item.product_id) === Number(productId)
                    ? { ...item, quantity }
                    : item,
            ),
        );
    };

    const submit = (e) => {
        e.preventDefault();
        post(route("transactions.store"), { preserveScroll: true });
    };

    return (
        <AdminLayout
            title="Tambah Transaksi"
            subtitle="Buat pesanan baru dan tambahkan produk ke keranjang"
        >
            <Head title="Tambah Transaksi" />

            <div className="space-y-6 pb-10">
                {/* Breadcrumb + kembali */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Link
                            href={route("dashboard")}
                            className="hover:text-[#842630]"
                        >
                            Dashboard
                        </Link>
                        <span>/</span>
                        <Link
                            href={route("transactions.index")}
                            className="hover:text-[#842630]"
                        >
                            Transaksi
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-[#842630]">
                            Tambah Transaksi
                        </span>
                    </div>

                    <Link
                        href={route("transactions.index")}
                        className="inline-flex items-center justify-center gap-1.5 self-start rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                    >
                        <Icon name="back" className="h-4 w-4" />
                        Kembali
                    </Link>
                </div>

                <form onSubmit={submit}>
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        {/* Kolom kiri */}
                        <div className="space-y-6 xl:col-span-2">
                            {/* Informasi pelanggan */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                                <SectionHeader
                                    icon="user"
                                    title="Informasi Pelanggan"
                                    desc="Pilih pelanggan terdaftar atau isi data pelanggan secara manual."
                                />

                                {/* Pencarian dan pemilihan pelanggan terdaftar */}
                                <div className="mb-5">
                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                        <label className="block text-sm font-semibold text-gray-700">
                                            Cari Pelanggan Terdaftar
                                        </label>
                                        <span className="text-xs text-gray-400">
                                            {customers.length} pelanggan
                                            terdaftar
                                        </span>
                                    </div>

                                    <div className="relative">
                                        <Icon
                                            name="search"
                                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                        />
                                        <input
                                            type="text"
                                            value={customerSearch}
                                            onFocus={() =>
                                                setShowCustomerResults(true)
                                            }
                                            onChange={(e) => {
                                                setCustomerSearch(
                                                    e.target.value,
                                                );
                                                setShowCustomerResults(true);
                                            }}
                                            placeholder="Cari berdasarkan nama atau nomor telepon..."
                                            className={`${inputClass} pl-10`}
                                        />

                                        {showCustomerResults && (
                                            <>
                                                <button
                                                    type="button"
                                                    aria-label="Tutup hasil pencarian pelanggan"
                                                    className="fixed inset-0 z-10 cursor-default"
                                                    onClick={() =>
                                                        setShowCustomerResults(
                                                            false,
                                                        )
                                                    }
                                                />
                                                <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-64 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
                                                    {filteredCustomers.length >
                                                    0 ? (
                                                        filteredCustomers.map(
                                                            (customer) => (
                                                                <button
                                                                    key={
                                                                        customer.id
                                                                    }
                                                                    type="button"
                                                                    onClick={() =>
                                                                        selectCustomer(
                                                                            customer,
                                                                        )
                                                                    }
                                                                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-[#842630]/5"
                                                                >
                                                                    <span className="min-w-0">
                                                                        <span className="block truncate text-sm font-semibold text-gray-800">
                                                                            {
                                                                                customer.name
                                                                            }
                                                                        </span>
                                                                        <span className="mt-0.5 block text-xs text-gray-400">
                                                                            {customer.phone ||
                                                                                "Nomor telepon belum tersedia"}
                                                                        </span>
                                                                    </span>
                                                                    <span className="flex-shrink-0 rounded-lg bg-[#842630]/10 px-2.5 py-1.5 text-xs font-semibold text-[#842630]">
                                                                        Pilih
                                                                    </span>
                                                                </button>
                                                            ),
                                                        )
                                                    ) : (
                                                        <p className="px-3 py-5 text-center text-sm text-gray-400">
                                                            {customers.length ===
                                                            0
                                                                ? "Belum ada pelanggan terdaftar. Isi data pelanggan secara manual."
                                                                : "Pelanggan tidak ditemukan."}
                                                        </p>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {data.customer_id && (
                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5">
                                            <div className="flex min-w-0 items-center gap-2 text-xs text-emerald-700">
                                                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-100">
                                                    <Icon
                                                        name="user"
                                                        className="h-3.5 w-3.5"
                                                    />
                                                </span>
                                                <span className="truncate">
                                                    Pelanggan dipilih:{" "}
                                                    <strong>
                                                        {data.customer_name}
                                                    </strong>
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={clearCustomer}
                                                className="text-xs font-semibold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                                            >
                                                Hapus pilihan
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div className="mb-4 border-t border-gray-100 pt-5">
                                    <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                        Detail pelanggan transaksi
                                    </p>
                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                Nama Pelanggan{" "}
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </label>
                                            <input
                                                type="text"
                                                value={data.customer_name}
                                                onChange={(e) =>
                                                    setData({
                                                        ...data,
                                                        customer_id: null,
                                                        customer_name:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="Masukkan nama pelanggan"
                                                className={inputClass}
                                            />
                                            {errors.customer_name && (
                                                <p className="mt-2 text-xs text-red-500">
                                                    {errors.customer_name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-gray-700">
                                                Nomor Telepon
                                            </label>
                                            <input
                                                type="text"
                                                value={data.customer_phone}
                                                onChange={(e) =>
                                                    setData({
                                                        ...data,
                                                        customer_id: null,
                                                        customer_phone:
                                                            e.target.value,
                                                    })
                                                }
                                                placeholder="08xxxxxxxxxx"
                                                className={inputClass}
                                            />
                                            {errors.customer_phone && (
                                                <p className="mt-2 text-xs text-red-500">
                                                    {errors.customer_phone}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <p className="mt-3 text-xs leading-relaxed text-gray-400">
                                        Kamu juga bisa membuat transaksi tanpa
                                        memilih pelanggan terdaftar. Isi nama
                                        pelanggan secara manual jika diperlukan.
                                    </p>
                                </div>
                            </section>

                            {/* Pilih produk */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                                <SectionHeader
                                    icon="bowl"
                                    title="Pilih Produk"
                                    desc="Pilih produk yang ingin dipesan."
                                    right={
                                        <div className="relative w-full sm:w-64">
                                            <Icon
                                                name="search"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                            />
                                            <input
                                                type="text"
                                                value={search}
                                                onChange={(e) =>
                                                    setSearch(e.target.value)
                                                }
                                                placeholder="Cari nama produk..."
                                                className={`${inputClass} pl-10`}
                                            />
                                        </div>
                                    }
                                />

                                {filteredProducts.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        {filteredProducts.map((product) => {
                                            const qty = getQty(product.id);
                                            const disabled =
                                                product.stock <= 0 ||
                                                qty >= product.stock;

                                            return (
                                                <div
                                                    key={product.id}
                                                    className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                                                        qty > 0
                                                            ? "border-[#842630]/40 bg-[#842630]/[0.03]"
                                                            : "border-gray-100 hover:border-[#842630]/30"
                                                    }`}
                                                >
                                                    <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                                        {product.image ? (
                                                            <img
                                                                src={`/storage/${product.image}`}
                                                                alt={
                                                                    product.name
                                                                }
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="flex h-full w-full items-center justify-center text-gray-300">
                                                                <Icon
                                                                    name="bowl"
                                                                    className="h-7 w-7"
                                                                />
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="truncate text-sm font-bold text-[#19191C]">
                                                            {product.name}
                                                        </h3>
                                                        <p className="mt-1 text-sm font-bold text-[#842630]">
                                                            {formatRupiah(
                                                                product.price,
                                                            )}
                                                        </p>
                                                        <p
                                                            className={`mt-0.5 text-xs ${
                                                                product.stock <=
                                                                0
                                                                    ? "font-semibold text-red-500"
                                                                    : "text-gray-400"
                                                            }`}
                                                        >
                                                            {product.stock <= 0
                                                                ? "Stok habis"
                                                                : `Stok: ${product.stock}`}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addProduct(product)
                                                        }
                                                        disabled={disabled}
                                                        title="Tambah ke keranjang"
                                                        className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-[#842630] text-white transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                                                    >
                                                        <Icon
                                                            name="plus"
                                                            className="h-4 w-4"
                                                        />
                                                    </button>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="py-12 text-center">
                                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                            <Icon
                                                name="bowl"
                                                className="h-6 w-6"
                                            />
                                        </div>
                                        <p className="text-sm font-semibold text-gray-700">
                                            Produk tidak ditemukan
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Coba kata kunci pencarian lainnya.
                                        </p>
                                    </div>
                                )}

                                {errors.items && (
                                    <p className="mt-4 text-sm text-red-500">
                                        {errors.items}
                                    </p>
                                )}
                            </section>

                            {/* Keranjang */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                                <SectionHeader
                                    icon="cart"
                                    title="Keranjang Pesanan"
                                    desc={`${selectedProducts.length} jenis produk dipilih.`}
                                    right={
                                        <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630]">
                                            {totalItems} Item
                                        </span>
                                    }
                                />

                                {selectedProducts.length > 0 ? (
                                    <div className="space-y-3">
                                        {selectedProducts.map((item) => (
                                            <div
                                                key={item.product_id}
                                                className="flex flex-col gap-3 rounded-xl border border-gray-100 p-3 sm:flex-row sm:items-center"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <h3 className="truncate text-sm font-bold text-[#19191C]">
                                                        {item.product.name}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-gray-400">
                                                        {formatRupiah(
                                                            item.product.price,
                                                        )}{" "}
                                                        / item
                                                    </p>
                                                </div>

                                                <div className="flex items-center justify-between gap-4 sm:justify-end">
                                                    <div className="flex items-center overflow-hidden rounded-xl border border-gray-200">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuantity(
                                                                    item.product_id,
                                                                    item.quantity -
                                                                        1,
                                                                )
                                                            }
                                                            className="flex h-9 w-9 items-center justify-center text-gray-600 hover:bg-gray-100"
                                                        >
                                                            <Icon
                                                                name="minus"
                                                                className="h-4 w-4"
                                                            />
                                                        </button>
                                                        <span className="w-9 text-center text-sm font-semibold">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                updateQuantity(
                                                                    item.product_id,
                                                                    item.quantity +
                                                                        1,
                                                                )
                                                            }
                                                            disabled={
                                                                item.quantity >=
                                                                item.product
                                                                    .stock
                                                            }
                                                            className="flex h-9 w-9 items-center justify-center text-gray-600 hover:bg-gray-100 disabled:text-gray-300 disabled:hover:bg-transparent"
                                                        >
                                                            <Icon
                                                                name="plus"
                                                                className="h-4 w-4"
                                                            />
                                                        </button>
                                                    </div>

                                                    <p className="min-w-[110px] text-right text-sm font-bold text-[#19191C]">
                                                        {formatRupiah(
                                                            item.subtotal,
                                                        )}
                                                    </p>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeProduct(
                                                                item.product_id,
                                                            )
                                                        }
                                                        title="Hapus produk"
                                                        className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Icon
                                                            name="trash"
                                                            className="h-4 w-4"
                                                        />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-xl border-2 border-dashed border-gray-100 py-10 text-center">
                                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                            <Icon
                                                name="cart"
                                                className="h-6 w-6"
                                            />
                                        </div>
                                        <p className="text-sm font-semibold text-gray-700">
                                            Keranjang masih kosong
                                        </p>
                                        <p className="mt-1 text-xs text-gray-400">
                                            Tambahkan produk untuk memulai
                                            transaksi.
                                        </p>
                                    </div>
                                )}
                            </section>
                        </div>

                        {/* Kolom kanan */}
                        <div className="space-y-6">
                            {/* Pembayaran */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                                <SectionHeader
                                    icon="wallet"
                                    tone="green"
                                    title="Pembayaran"
                                    desc="Pilih metode pembayaran."
                                />

                                <div className="space-y-2">
                                    {paymentMethods.map((method) => {
                                        const active =
                                            data.payment_method ===
                                            method.value;

                                        return (
                                            <button
                                                key={method.value}
                                                type="button"
                                                onClick={() =>
                                                    setData(
                                                        "payment_method",
                                                        method.value,
                                                    )
                                                }
                                                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                                                    active
                                                        ? "border-[#842630] bg-[#842630]/5"
                                                        : "border-gray-200 hover:border-gray-300"
                                                }`}
                                            >
                                                <span className="flex-1">
                                                    <span className="block text-sm font-semibold text-[#19191C]">
                                                        {method.label}
                                                    </span>
                                                    <span className="block text-xs text-gray-400">
                                                        {method.desc}
                                                    </span>
                                                </span>
                                                <span
                                                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                                                        active
                                                            ? "border-[#842630]"
                                                            : "border-gray-300"
                                                    }`}
                                                >
                                                    {active && (
                                                        <span className="h-2 w-2 rounded-full bg-[#842630]" />
                                                    )}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {errors.payment_method && (
                                    <p className="mt-2 text-xs text-red-500">
                                        {errors.payment_method}
                                    </p>
                                )}

                                <div className="mt-6">
                                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                                        Catatan Pesanan
                                    </label>
                                    <textarea
                                        rows="4"
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData("notes", e.target.value)
                                        }
                                        placeholder="Tambahkan catatan jika diperlukan..."
                                        className={`${inputClass} resize-none`}
                                    />
                                    {errors.notes && (
                                        <p className="mt-2 text-xs text-red-500">
                                            {errors.notes}
                                        </p>
                                    )}
                                </div>
                            </section>

                            {/* Ringkasan */}
                            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6 xl:sticky xl:top-24">
                                <h2 className="mb-5 font-bold text-[#19191C]">
                                    Ringkasan Transaksi
                                </h2>

                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between text-gray-500">
                                        <span>Total Jenis Produk</span>
                                        <span className="font-semibold text-[#19191C]">
                                            {selectedProducts.length}
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-gray-500">
                                        <span>Total Item</span>
                                        <span className="font-semibold text-[#19191C]">
                                            {totalItems}
                                        </span>
                                    </div>

                                    <div className="mt-4 border-t border-dashed border-gray-200 pt-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="font-bold text-[#19191C]">
                                                Total Pembayaran
                                            </span>
                                            <span className="text-xl font-extrabold text-[#842630]">
                                                {formatRupiah(totalPrice)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={
                                        processing || data.items.length === 0
                                    }
                                    className="mt-6 w-full rounded-xl bg-[#842630] py-3 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
                                >
                                    {processing
                                        ? "Menyimpan Transaksi..."
                                        : "Simpan Transaksi"}
                                </button>

                                <Link
                                    href={route("transactions.index")}
                                    className="mt-3 block w-full rounded-xl border border-gray-200 bg-white py-3 text-center text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                                >
                                    Batal
                                </Link>

                                <p className="mt-3 text-center text-[11px] leading-relaxed text-gray-400">
                                    Pastikan informasi pelanggan dan pesanan
                                    sudah benar sebelum menyimpan transaksi.
                                </p>
                            </section>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
