import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Head, Link, router, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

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
        edit: <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />,
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                <path d="M10 11v5m4-5v5" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        cart: (
            <>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
            </>
        ),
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

const formatNumber = (value) =>
    new Intl.NumberFormat("id-ID").format(value || 0);

const StatCard = ({ title, value, description, icon, tone }) => (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}
        >
            <Icon name={icon} size={22} />
        </div>

        <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400">{title}</p>
            <p className="mt-1 truncate text-xl font-extrabold text-[#19191C]">
                {value}
            </p>
            <p className="mt-0.5 truncate text-xs text-gray-400">
                {description}
            </p>
        </div>
    </div>
);

const FieldError = ({ message }) =>
    message ? <p className="mt-1.5 text-xs text-red-600">{message}</p> : null;

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

const thClass =
    "px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500";

const emptyForm = { name: "", phone: "", email: "", address: "", notes: "" };

/* ------------------------------------------------------------------ */
/* MODAL TAMBAH / EDIT PELANGGAN                                       */
/* ------------------------------------------------------------------ */

function CustomerModal({ show, onClose, customer = null }) {
    const isEdit = Boolean(customer);

    const { data, setData, post, put, processing, errors, clearErrors } =
        useForm(emptyForm);

    const [rendered, setRendered] = useState(show);
    const [entered, setEntered] = useState(false);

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

    useEffect(() => {
        if (!show) return;

        clearErrors();
        setData(
            customer
                ? {
                      name: customer.name || "",
                      phone: customer.phone || "",
                      email: customer.email || "",
                      address: customer.address || "",
                      notes: customer.notes || "",
                  }
                : emptyForm,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show, customer?.id]);

    const handleClose = () => {
        if (processing) return;
        onClose();
    };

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

    const handleSubmit = (e) => {
        e.preventDefault();

        const options = { preserveScroll: true, onSuccess: () => onClose() };

        if (isEdit) {
            put(`/customers/${customer.id}`, options);
        } else {
            post("/customers", options);
        }
    };

    if (!rendered) return null;

    const inputClass = (field, extra = "") =>
        `w-full rounded-xl border ${
            errors[field] ? "border-red-400" : "border-gray-200"
        } bg-white py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10 ${extra}`;

    const leadingIcon = (name) => (
        <Icon
            name={name}
            size={17}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />
    );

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
                aria-labelledby="customer-modal-title"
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
                            <Icon name={isEdit ? "edit" : "user"} size={24} />
                        </div>

                        <div>
                            <h2
                                id="customer-modal-title"
                                className="text-xl font-bold text-[#19191C]"
                            >
                                {isEdit ? "Edit Pelanggan" : "Tambah Pelanggan"}
                            </h2>
                            <p className="mt-0.5 text-sm text-gray-500">
                                {isEdit
                                    ? `Perbarui informasi ${customer.name}.`
                                    : "Masukkan informasi pelanggan baru."}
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

                <form onSubmit={handleSubmit}>
                    <div className="max-h-[calc(100vh-16rem)] space-y-5 overflow-y-auto px-7 py-6">
                        <div>
                            <label className={labelClass}>
                                Nama Pelanggan{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                {leadingIcon("user")}
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData("name", e.target.value)
                                    }
                                    placeholder="Masukkan nama pelanggan"
                                    className={inputClass("name", "pl-12 pr-4")}
                                    autoFocus
                                />
                            </div>
                            <FieldError message={errors.name} />
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className={labelClass}>
                                    Nomor Telepon
                                </label>
                                <div className="relative">
                                    {leadingIcon("phone")}
                                    <input
                                        type="text"
                                        value={data.phone}
                                        onChange={(e) =>
                                            setData("phone", e.target.value)
                                        }
                                        placeholder="08xxxxxxxxxx"
                                        className={inputClass(
                                            "phone",
                                            "pl-12 pr-4",
                                        )}
                                    />
                                </div>
                                <FieldError message={errors.phone} />
                            </div>

                            <div>
                                <label className={labelClass}>Email</label>
                                <div className="relative">
                                    {leadingIcon("mail")}
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        placeholder="email@example.com"
                                        className={inputClass(
                                            "email",
                                            "pl-12 pr-4",
                                        )}
                                    />
                                </div>
                                <FieldError message={errors.email} />
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Alamat</label>
                            <textarea
                                value={data.address}
                                onChange={(e) =>
                                    setData("address", e.target.value)
                                }
                                rows="3"
                                placeholder="Masukkan alamat pelanggan"
                                className={inputClass(
                                    "address",
                                    "resize-none px-4",
                                )}
                            />
                            <FieldError message={errors.address} />
                        </div>

                        <div>
                            <label className={labelClass}>Catatan</label>
                            <textarea
                                value={data.notes}
                                onChange={(e) =>
                                    setData("notes", e.target.value)
                                }
                                rows="2"
                                placeholder="Catatan tambahan (opsional)"
                                className={inputClass(
                                    "notes",
                                    "resize-none px-4",
                                )}
                            />
                            <FieldError message={errors.notes} />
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
                                  : "Simpan Pelanggan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>,
        document.body,
    );
}

/* ------------------------------------------------------------------ */
/* HALAMAN PELANGGAN                                                   */
/* ------------------------------------------------------------------ */

export default function Index({ customers, filters = {}, stats = {} }) {
    const { flash } = usePage().props;

    const [search, setSearch] = useState(filters.search || "");
    const [modal, setModal] = useState({ open: false, customer: null });

    useEffect(() => {
        setSearch(filters.search || "");
    }, [filters.search]);

    const openCreate = () => setModal({ open: true, customer: null });
    const openEdit = (customer) => setModal({ open: true, customer });
    const closeModal = () =>
        setModal((current) => ({ ...current, open: false }));

    const handleSearch = (e) => {
        e.preventDefault();

        router.get(
            "/customers",
            { search },
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const clearSearch = () => {
        setSearch("");

        router.get(
            "/customers",
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleDelete = (customer) => {
        if (
            !window.confirm(
                `Apakah kamu yakin ingin menghapus pelanggan "${customer.name}"?`,
            )
        )
            return;

        router.delete(`/customers/${customer.id}`, { preserveScroll: true });
    };

    const customerData = customers?.data || [];
    const paginationLinks = customers?.links || [];

    return (
        <AdminLayout
            title="Manajemen Pelanggan"
            subtitle="Kelola seluruh data pelanggan RALING"
        >
            <Head title="Manajemen Pelanggan - RALING" />

            <div className="space-y-6 pb-10">
                {/* Breadcrumb + aksi */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Link
                            href="/dashboard"
                            className="transition hover:text-[#842630]"
                        >
                            Dashboard
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-[#842630]">
                            Pelanggan
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Pelanggan
                    </button>
                </div>

                {/* Flash */}
                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                            <Icon name="check" size={15} />
                        </span>
                        {flash.success}
                    </div>
                )}

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard
                        title="Total Pelanggan"
                        value={formatNumber(stats.total_customers)}
                        description="Seluruh pelanggan terdaftar"
                        icon="users"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Pelanggan Aktif"
                        value={formatNumber(stats.active_customers)}
                        description="Memiliki riwayat transaksi"
                        icon="user"
                        tone="bg-emerald-50 text-emerald-600"
                    />
                    <StatCard
                        title="Total Transaksi Pelanggan"
                        value={formatNumber(stats.total_transactions)}
                        description="Transaksi terhubung ke pelanggan"
                        icon="cart"
                        tone="bg-blue-50 text-blue-600"
                    />
                </div>

                {/* Tabel */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                        <div className="flex items-center gap-3">
                            <div>
                                <h2 className="font-bold text-[#19191C]">
                                    Daftar Pelanggan
                                </h2>
                                <p className="mt-0.5 text-xs text-gray-400">
                                    Informasi seluruh pelanggan yang terdaftar.
                                </p>
                            </div>

                            <span className="hidden w-fit rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630] sm:inline-flex">
                                {formatNumber(
                                    customers?.total ?? customerData.length,
                                )}{" "}
                                Pelanggan
                            </span>
                        </div>

                        <form
                            onSubmit={handleSearch}
                            className="flex w-full gap-2 lg:max-w-md"
                        >
                            <div className="relative min-w-0 flex-1">
                                <Icon
                                    name="search"
                                    size={16}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari nama, telepon, email..."
                                    className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                                />
                            </div>

                            <button
                                type="submit"
                                className="rounded-xl bg-[#842630] px-4 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                            >
                                Cari
                            </button>

                            {filters.search && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-500 transition hover:bg-gray-50"
                                >
                                    Reset
                                </button>
                            )}
                        </form>
                    </div>

                    {customerData.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[#FAFAFA]">
                                    <tr>
                                        <th className={thClass}>Pelanggan</th>
                                        <th className={thClass}>Kontak</th>
                                        <th className={thClass}>Alamat</th>
                                        <th
                                            className={`${thClass} text-center`}
                                        >
                                            Transaksi
                                        </th>
                                        <th
                                            className={`${thClass} text-center`}
                                        >
                                            Tanggal Daftar
                                        </th>
                                        <th
                                            className={`${thClass} text-center`}
                                        >
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {customerData.map((customer) => (
                                        <tr
                                            key={customer.id}
                                            className="transition hover:bg-gray-50/60"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#842630]/10 text-sm font-bold uppercase text-[#842630]">
                                                        {customer.name?.charAt(
                                                            0,
                                                        )}
                                                    </div>

                                                    <div>
                                                        <p className="text-sm font-bold text-[#19191C]">
                                                            {customer.name}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-400">
                                                            ID: #{customer.id}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-1.5">
                                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                                        <Icon
                                                            name="phone"
                                                            size={14}
                                                            className="text-gray-400"
                                                        />
                                                        {customer.phone || "-"}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-gray-400">
                                                        <Icon
                                                            name="mail"
                                                            size={14}
                                                        />
                                                        {customer.email || "-"}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="max-w-[220px] px-6 py-4">
                                                <div className="flex items-start gap-2 text-sm leading-relaxed text-gray-500">
                                                    <Icon
                                                        name="map"
                                                        size={14}
                                                        className="mt-1 text-gray-400"
                                                    />
                                                    <span className="line-clamp-2">
                                                        {customer.address || (
                                                            <span className="italic text-gray-400">
                                                                Belum ada alamat
                                                            </span>
                                                        )}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-[#842630]/10 px-3 py-1 text-xs font-bold text-[#842630]">
                                                    {formatNumber(
                                                        customer.transactions_count,
                                                    )}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-center text-sm text-gray-500">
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
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEdit(customer)
                                                        }
                                                        title="Edit"
                                                        aria-label={`Edit ${customer.name}`}
                                                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100"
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
                                                        title="Hapus"
                                                        aria-label={`Hapus ${customer.name}`}
                                                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100"
                                                    >
                                                        <Icon
                                                            name="trash"
                                                            size={16}
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-6 py-14 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                <Icon name="users" size={24} />
                            </div>

                            <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                {filters.search
                                    ? "Pelanggan Tidak Ditemukan"
                                    : "Belum Ada Pelanggan"}
                            </h4>
                            <p className="mt-1 text-xs text-gray-400">
                                {filters.search
                                    ? "Coba gunakan kata kunci pencarian yang berbeda."
                                    : "Tambahkan pelanggan pertama untuk mulai mengelola data pelanggan."}
                            </p>

                            {!filters.search && (
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                >
                                    <Icon name="plus" size={16} />
                                    Tambah Pelanggan
                                </button>
                            )}
                        </div>
                    )}

                    {customerData.length > 0 && (
                        <div className="flex flex-col justify-between gap-4 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center">
                            <p className="text-xs text-gray-400">
                                Menampilkan {customers.from || 0}–
                                {customers.to || 0} dari {customers.total || 0}{" "}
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
                                            if (!link.url) e.preventDefault();
                                        }}
                                        className={`flex h-9 min-w-9 items-center justify-center rounded-xl px-3 text-xs font-semibold transition ${
                                            link.active
                                                ? "bg-[#842630] text-white shadow-sm"
                                                : link.url
                                                  ? "border border-gray-200 bg-white text-gray-500 hover:border-[#842630] hover:text-[#842630]"
                                                  : "cursor-not-allowed border border-gray-100 bg-white text-gray-300"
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
            </div>

            <CustomerModal
                show={modal.open}
                onClose={closeModal}
                customer={modal.customer}
            />
        </AdminLayout>
    );
}
