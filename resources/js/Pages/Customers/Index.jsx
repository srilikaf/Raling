import React, { useState, useEffect } from "react";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

/*
|--------------------------------------------------------------------------
| ICON COMPONENT
|--------------------------------------------------------------------------
*/

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        user: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        phone: (
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.9L7.1 10.5a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.9-.6l3 .5a2 2 0 0 1 2.1 2.4z" />
        ),
        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),
        map: (
            <>
                <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
                <path d="M9 3v15M15 6v15" />
            </>
        ),
        edit: (
            <>
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        cart: (
            <>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </>
        ),
        arrow: <path d="m9 18 6-6-6-6" />,
        chevron: <path d="m9 18 6-6-6-6" />,
        check: <path d="m5 12 4 4L19 6" />,
        info: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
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
            {paths[name] || paths.info}
        </svg>
    );
};

/*
|--------------------------------------------------------------------------
| FORMAT RUPIAH
|--------------------------------------------------------------------------
*/

const formatNumber = (value) => {
    return new Intl.NumberFormat("id-ID").format(value || 0);
};

/*
|--------------------------------------------------------------------------
| INPUT COMPONENT
|--------------------------------------------------------------------------
*/

const InputField = ({
    label,
    name,
    value,
    onChange,
    error,
    placeholder,
    icon,
    type = "text",
    required = false,
}) => (
    <div>
        <label className="mb-2 block text-xs font-bold text-gray-700">
            {label}
            {required && <span className="ml-1 text-red-500">*</span>}
        </label>

        <div className="relative">
            {icon && (
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                    <Icon name={icon} size={17} />
                </div>
            )}

            <input
                type={type}
                name={name}
                value={value || ""}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-xl border ${
                    error ? "border-red-400" : "border-gray-200"
                } bg-white py-3 ${
                    icon ? "pl-11" : "pl-4"
                } pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`}
            />
        </div>

        {error && <p className="mt-1.5 text-xs text-red-500">{error}</p>}
    </div>
);

/*
|--------------------------------------------------------------------------
| MODAL PELANGGAN
|--------------------------------------------------------------------------
*/

function CustomerModal({ show, onClose, customer = null }) {
    const isEdit = Boolean(customer);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm({
            name: "",
            phone: "",
            email: "",
            address: "",
            notes: "",
        });

    useEffect(() => {
        if (show) {
            setData({
                name: customer?.name || "",
                phone: customer?.phone || "",
                email: customer?.email || "",
                address: customer?.address || "",
                notes: customer?.notes || "",
            });

            clearErrors();
        }
    }, [show, customer]);

    const closeModal = () => {
        if (processing) return;

        reset();
        clearErrors();
        onClose();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEdit) {
            put(`/customers/${customer.id}`, {
                onSuccess: () => {
                    closeModal();
                },
            });
        } else {
            post("/customers", {
                onSuccess: () => {
                    closeModal();
                },
            });
        }
    };

    if (!show) return null;

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    closeModal();
                }
            }}
        >
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                {/* HEADER */}

                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                            <Icon name={isEdit ? "edit" : "user"} size={21} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                {isEdit ? "Edit Pelanggan" : "Tambah Pelanggan"}
                            </h2>

                            <p className="mt-0.5 text-xs text-gray-500">
                                {isEdit
                                    ? "Perbarui informasi pelanggan."
                                    : "Masukkan informasi pelanggan baru."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={closeModal}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                    >
                        <Icon name="close" size={20} />
                    </button>
                </div>

                {/* FORM */}

                <form onSubmit={handleSubmit} className="space-y-5 p-6">
                    <InputField
                        label="Nama Pelanggan"
                        name="name"
                        value={data.name}
                        onChange={(e) => setData("name", e.target.value)}
                        placeholder="Masukkan nama pelanggan"
                        icon="user"
                        error={errors.name}
                        required
                    />

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <InputField
                            label="Nomor Telepon"
                            name="phone"
                            value={data.phone}
                            onChange={(e) => setData("phone", e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            icon="phone"
                            error={errors.phone}
                        />

                        <InputField
                            label="Email"
                            name="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            placeholder="email@example.com"
                            icon="mail"
                            error={errors.email}
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-bold text-gray-700">
                            Alamat
                        </label>

                        <textarea
                            value={data.address}
                            onChange={(e) => setData("address", e.target.value)}
                            rows="3"
                            placeholder="Masukkan alamat pelanggan"
                            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        />

                        {errors.address && (
                            <p className="mt-1.5 text-xs text-red-500">
                                {errors.address}
                            </p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-xs font-bold text-gray-700">
                            Catatan
                        </label>

                        <textarea
                            value={data.notes}
                            onChange={(e) => setData("notes", e.target.value)}
                            rows="2"
                            placeholder="Catatan tambahan (opsional)"
                            className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        />

                        {errors.notes && (
                            <p className="mt-1.5 text-xs text-red-500">
                                {errors.notes}
                            </p>
                        )}
                    </div>

                    {/* FOOTER */}

                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={closeModal}
                            disabled={processing}
                            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                        >
                            Batal
                        </button>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6e1e27] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Icon name="check" size={17} />
                                    {isEdit
                                        ? "Simpan Perubahan"
                                        : "Simpan Pelanggan"}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/*
|--------------------------------------------------------------------------
| HALAMAN MANAJEMEN PELANGGAN
|--------------------------------------------------------------------------
*/

export default function Index({ customers, filters = {}, stats = {} }) {
    const { flash } = usePage().props;

    const [search, setSearch] = useState(filters.search || "");
    const [showModal, setShowModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    /*
    |--------------------------------------------------------------------------
    | Pencarian
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        setSearch(filters.search || "");
    }, [filters.search]);

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            "/customers",
            { search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const clearSearch = () => {
        setSearch("");

        router.get(
            "/customers",
            {},
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    /*
    |--------------------------------------------------------------------------
    | Modal Tambah dan Edit
    |--------------------------------------------------------------------------
    */

    const openCreateModal = () => {
        setSelectedCustomer(null);
        setShowModal(true);
    };

    const openEditModal = (customer) => {
        setSelectedCustomer(customer);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedCustomer(null);
    };

    /*
    |--------------------------------------------------------------------------
    | Hapus Pelanggan
    |--------------------------------------------------------------------------
    */

    const handleDelete = (customer) => {
        const confirmed = window.confirm(
            `Apakah kamu yakin ingin menghapus pelanggan "${customer.name}"?`,
        );

        if (!confirmed) return;

        router.delete(`/customers/${customer.id}`, {
            preserveScroll: true,
        });
    };

    /*
    |--------------------------------------------------------------------------
    | Data Pagination
    |--------------------------------------------------------------------------
    */

    const customerData = customers?.data || [];
    const paginationLinks = customers?.links || [];

    return (
        <AdminLayout
            title="Manajemen Pelanggan"
            subtitle="Kelola seluruh data pelanggan RALING"
        >
            <Head title="Manajemen Pelanggan - RALING" />

            <div className="space-y-7">
                {/* BREADCRUMB */}

                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <Link
                        href="/dashboard"
                        className="text-gray-400 transition hover:text-[#842630]"
                    >
                        Workspace
                    </Link>

                    <Icon name="arrow" size={14} />

                    <span className="font-semibold text-[#842630]">
                        Manajemen Pelanggan
                    </span>
                </div>

                {/* HEADER */}

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-2xl font-bold text-gray-900">
                                Manajemen Pelanggan
                            </h1>

                            <span className="rounded-full bg-[#842630]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#842630]">
                                Customers
                            </span>
                        </div>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Kelola informasi dan riwayat pelanggan RALING.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6e1e27]"
                    >
                        <Icon name="plus" size={18} />
                        Tambah Pelanggan
                    </button>
                </div>

                {/* FLASH SUCCESS */}

                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
                            <Icon name="check" size={17} />
                        </div>

                        <p className="font-medium">{flash.success}</p>
                    </div>
                )}

                {/* STATISTIK */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {/* TOTAL PELANGGAN */}

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500">
                                    Total Pelanggan
                                </p>

                                <h3 className="mt-2 text-2xl font-black text-gray-900">
                                    {formatNumber(stats.total_customers)}
                                </h3>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Seluruh pelanggan terdaftar
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                                <Icon name="users" size={23} />
                            </div>
                        </div>
                    </div>

                    {/* PELANGGAN AKTIF */}

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500">
                                    Pelanggan Aktif
                                </p>

                                <h3 className="mt-2 text-2xl font-black text-gray-900">
                                    {formatNumber(stats.active_customers)}
                                </h3>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Memiliki riwayat transaksi
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Icon name="user" size={23} />
                            </div>
                        </div>
                    </div>

                    {/* TOTAL TRANSAKSI */}

                    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500">
                                    Total Transaksi Pelanggan
                                </p>

                                <h3 className="mt-2 text-2xl font-black text-gray-900">
                                    {formatNumber(stats.total_transactions)}
                                </h3>

                                <p className="mt-1 text-[11px] text-gray-400">
                                    Transaksi terhubung ke pelanggan
                                </p>
                            </div>

                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                                <Icon name="cart" size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* TABLE CONTAINER */}

                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    {/* TABLE HEADER */}

                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <h3 className="text-sm font-bold text-gray-900">
                                Daftar Pelanggan
                            </h3>

                            <p className="mt-1 text-xs text-gray-500">
                                Informasi seluruh pelanggan yang terdaftar.
                            </p>
                        </div>

                        {/* SEARCH */}

                        <form
                            onSubmit={handleSearch}
                            className="flex w-full gap-2 sm:max-w-md"
                        >
                            <div className="relative min-w-0 flex-1">
                                <Icon
                                    name="search"
                                    size={17}
                                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama, telepon, email..."
                                    className="w-full rounded-xl border border-gray-200 py-2.5 pl-10 pr-3 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                                />
                            </div>

                            <button
                                type="submit"
                                className="rounded-xl bg-[#842630] px-4 text-xs font-bold text-white transition hover:bg-[#6e1e27]"
                            >
                                Cari
                            </button>

                            {filters.search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="rounded-xl border border-gray-200 px-3 text-xs font-semibold text-gray-500 transition hover:bg-gray-50"
                                >
                                    Reset
                                </button>
                            )}
                        </form>
                    </div>

                    {/* TABLE */}

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-50/70">
                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Pelanggan
                                    </th>

                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Kontak
                                    </th>

                                    <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Alamat
                                    </th>

                                    <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Transaksi
                                    </th>

                                    <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Tanggal Daftar
                                    </th>

                                    <th className="px-6 py-4 text-center text-[10px] font-bold uppercase tracking-wider text-gray-400">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {customerData.length > 0 ? (
                                    customerData.map((customer) => (
                                        <tr
                                            key={customer.id}
                                            className="transition hover:bg-gray-50/70"
                                        >
                                            {/* NAMA */}

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#842630]/10 text-sm font-bold uppercase text-[#842630]">
                                                        {customer.name
                                                            ?.charAt(0)
                                                            .toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <p className="text-sm font-bold text-gray-800">
                                                            {customer.name}
                                                        </p>

                                                        <p className="mt-0.5 text-[10px] text-gray-400">
                                                            ID: #{customer.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* KONTAK */}

                                            <td className="px-6 py-4">
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center gap-2 text-xs text-gray-600">
                                                        <Icon
                                                            name="phone"
                                                            size={13}
                                                            className="text-gray-400"
                                                        />

                                                        {customer.phone || "-"}
                                                    </div>

                                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                                        <Icon
                                                            name="mail"
                                                            size={13}
                                                        />

                                                        {customer.email || "-"}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* ALAMAT */}

                                            <td className="max-w-[220px] px-6 py-4">
                                                <div className="flex items-start gap-2 text-xs leading-relaxed text-gray-500">
                                                    <Icon
                                                        name="map"
                                                        size={14}
                                                        className="mt-0.5 shrink-0 text-gray-400"
                                                    />

                                                    <span className="line-clamp-2">
                                                        {customer.address ||
                                                            "Belum ada alamat"}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* TRANSAKSI */}

                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex min-w-9 items-center justify-center rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
                                                    {formatNumber(
                                                        customer.transactions_count,
                                                    )}
                                                </span>
                                            </td>

                                            {/* TANGGAL */}

                                            <td className="px-6 py-4 text-center">
                                                <p className="text-xs font-medium text-gray-600">
                                                    {customer.created_at
                                                        ? new Date(
                                                              customer.created_at,
                                                          ).toLocaleDateString(
                                                              "id-ID",
                                                              {
                                                                  day: "2-digit",
                                                                  month: "short",
                                                                  year: "numeric",
                                                              },
                                                          )
                                                        : "-"}
                                                </p>
                                            </td>

                                            {/* AKSI */}

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                customer,
                                                            )
                                                        }
                                                        title="Edit pelanggan"
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-[#842630]/30 hover:bg-[#842630]/5 hover:text-[#842630]"
                                                    >
                                                        <Icon
                                                            name="edit"
                                                            size={16}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDelete(
                                                                customer,
                                                            )
                                                        }
                                                        title="Hapus pelanggan"
                                                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Icon
                                                            name="trash"
                                                            size={16}
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="6"
                                            className="px-6 py-16 text-center"
                                        >
                                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                                                <Icon name="users" size={26} />
                                            </div>

                                            <h4 className="mt-4 text-sm font-bold text-gray-700">
                                                {filters.search
                                                    ? "Pelanggan tidak ditemukan"
                                                    : "Belum ada pelanggan"}
                                            </h4>

                                            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-gray-400">
                                                {filters.search
                                                    ? "Coba gunakan kata kunci pencarian yang berbeda."
                                                    : "Tambahkan pelanggan pertama untuk mulai mengelola data pelanggan RALING."}
                                            </p>

                                            {!filters.search && (
                                                <button
                                                    type="button"
                                                    onClick={openCreateModal}
                                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#6e1e27]"
                                                >
                                                    <Icon
                                                        name="plus"
                                                        size={15}
                                                    />
                                                    Tambah Pelanggan
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}

                    {customerData.length > 0 && (
                        <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                            <p className="text-xs text-gray-500">
                                Menampilkan{" "}
                                <span className="font-bold text-gray-700">
                                    {customers.from || 0}
                                </span>{" "}
                                sampai{" "}
                                <span className="font-bold text-gray-700">
                                    {customers.to || 0}
                                </span>{" "}
                                dari{" "}
                                <span className="font-bold text-gray-700">
                                    {customers.total || 0}
                                </span>{" "}
                                pelanggan
                            </p>

                            <div className="flex flex-wrap items-center gap-1.5">
                                {paginationLinks.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url || "#"}
                                        preserveScroll
                                        preserveState
                                        onClick={(e) => {
                                            if (!link.url) {
                                                e.preventDefault();
                                            }
                                        }}
                                        className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-3 text-xs font-semibold transition ${
                                            link.active
                                                ? "bg-[#842630] text-white shadow-sm"
                                                : link.url
                                                  ? "border border-gray-200 text-gray-500 hover:border-[#842630] hover:text-[#842630]"
                                                  : "cursor-not-allowed border border-gray-100 text-gray-300"
                                        }`}
                                    >
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </section>

                {/* INFORMATION */}

                <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                    <div className="mt-0.5 text-blue-600">
                        <Icon name="info" size={19} />
                    </div>

                    <div>
                        <p className="text-xs font-bold text-blue-800">
                            Informasi Manajemen Pelanggan
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-blue-700/80">
                            Data pelanggan digunakan untuk membantu pencatatan
                            transaksi dan melihat jumlah transaksi setiap
                            pelanggan. Menghapus data pelanggan tidak menghapus
                            riwayat transaksi yang sudah tersimpan.
                        </p>
                    </div>
                </div>
            </div>

            {/* MODAL */}

            <CustomerModal
                show={showModal}
                onClose={closeModal}
                customer={selectedCustomer}
            />
        </AdminLayout>
    );
}
