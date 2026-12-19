import React, { useEffect, useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const defaultCategories = [
    "Bahan Baku",
    "Operasional",
    "Transportasi",
    "Listrik dan Air",
    "Gaji Karyawan",
    "Peralatan",
    "Sewa Tempat",
    "Lainnya",
];

const paymentMethods = [
    { value: "cash", label: "Tunai" },
    { value: "transfer", label: "Transfer Bank" },
    { value: "qris", label: "QRIS" },
    { value: "debit", label: "Debit" },
];

const today = () => new Date().toLocaleDateString("en-CA");

const emptyForm = () => ({
    category: "",
    description: "",
    amount: "",
    expense_date: today(),
    payment_method: "cash",
    notes: "",
});

const Icon = ({ name, size = 20, className = "" }) => {
    const paths = {
        wallet: (
            <>
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M3 9h18M16 14h2" />
                <path d="M3 5l2-2h14" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        edit: <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />,
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                <path d="M10 11v5m4-5v5" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        filter: <path d="M4 6h16M7 12h10m-7 6h4" />,
        receipt: (
            <>
                <path d="M5 3h14v18l-3-2-4 2-4-2-3 2z" />
                <path d="M9 8h6m-6 4h6m-6 4h3" />
            </>
        ),
        chevron: <path d="m6 9 6 6 6-6" />,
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

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

const Required = () => <span className="text-red-500"> *</span>;

const FieldError = ({ children }) =>
    children ? <p className="mt-2 text-xs text-red-500">{children}</p> : null;

const SelectField = ({ className = "", children, ...props }) => (
    <div className="relative">
        <select
            {...props}
            className={`${inputClass} cursor-pointer appearance-none bg-none pr-10 ${className}`}
        >
            {children}
        </select>
        <Icon
            name="chevron"
            size={16}
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />
    </div>
);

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

export default function Index({
    expenses,
    filters = {},
    totalExpenses,
    categories: savedCategories = [],
}) {
    const [showModal, setShowModal] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    const [search, setSearch] = useState(filters.search || "");
    const [category, setCategory] = useState(filters.category || "");
    const [startDate, setStartDate] = useState(filters.start_date || "");
    const [endDate, setEndDate] = useState(filters.end_date || "");

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm(emptyForm());

    const allCategories = [
        ...new Set([...defaultCategories, ...savedCategories]),
    ];

    const expenseList = expenses?.data || [];
    const paginationLinks = expenses?.links || [];

    const hasFilter = search || category || startDate || endDate;

    // tutup modal dengan tombol Esc + kunci scroll halaman saat modal terbuka
    useEffect(() => {
        if (!showModal) return;

        const onKey = (e) => e.key === "Escape" && closeModal();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showModal]);

    const openCreateModal = () => {
        setEditingExpense(null);
        clearErrors();
        setData(emptyForm());
        setShowModal(true);
    };

    const openEditModal = (expense) => {
        setEditingExpense(expense);
        clearErrors();

        setData({
            category: expense.category || "",
            description: expense.description || "",
            amount: expense.amount || "",
            expense_date: expense.expense_date?.substring(0, 10) || "",
            payment_method: expense.payment_method || "cash",
            notes: expense.notes || "",
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingExpense(null);
        clearErrors();
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editingExpense) {
            put(route("expenses.update", editingExpense.id), options);
        } else {
            post(route("expenses.store"), options);
        }
    };

    const handleFilter = (e) => {
        e.preventDefault();

        router.get(
            route("expenses.index"),
            {
                search,
                category,
                start_date: startDate,
                end_date: endDate,
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilter = () => {
        setSearch("");
        setCategory("");
        setStartDate("");
        setEndDate("");

        router.get(
            route("expenses.index"),
            {},
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleDelete = (expense) => {
        if (
            window.confirm(
                `Apakah Anda yakin ingin menghapus pengeluaran "${expense.description}"?`,
            )
        ) {
            router.delete(route("expenses.destroy", expense.id), {
                preserveScroll: true,
            });
        }
    };

    return (
        <AdminLayout
            title="Pengeluaran"
            subtitle="Kelola dan pantau seluruh pengeluaran operasional RALING"
        >
            <Head title="Manajemen Pengeluaran" />

            <div className="space-y-6 pb-10">
                {/* Breadcrumb + aksi */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-gray-400">
                        <Link
                            href={route("dashboard")}
                            className="transition hover:text-[#842630]"
                        >
                            Dashboard
                        </Link>
                        <span>/</span>
                        <span className="font-semibold text-[#842630]">
                            Pengeluaran
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Pengeluaran
                    </button>
                </div>

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <StatCard
                        title="Total Pengeluaran"
                        value={formatRupiah(totalExpenses)}
                        description="Berdasarkan filter yang dipilih"
                        icon="wallet"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Jumlah Transaksi"
                        value={expenses?.total || 0}
                        description="Total data sesuai filter"
                        icon="receipt"
                        tone="bg-blue-50 text-blue-600"
                    />
                </div>

                {/* Filter */}
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                            <Icon name="filter" size={20} />
                        </div>
                        <div>
                            <h2 className="font-bold text-[#19191C]">
                                Pencarian dan Filter
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-400">
                                Cari berdasarkan nomor, keterangan, kategori,
                                atau rentang tanggal.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleFilter}>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                            <div className="xl:col-span-2">
                                <label className={labelClass}>
                                    Cari Pengeluaran
                                </label>
                                <div className="relative">
                                    <Icon
                                        name="search"
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                        placeholder="Cari nomor atau keterangan..."
                                        className={`${inputClass} pl-10`}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClass}>Kategori</label>
                                <SelectField
                                    value={category}
                                    onChange={(e) =>
                                        setCategory(e.target.value)
                                    }
                                >
                                    <option value="">Semua Kategori</option>
                                    {allCategories.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </SelectField>
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Dari Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={startDate}
                                    max={endDate || undefined}
                                    onChange={(e) =>
                                        setStartDate(e.target.value)
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className={labelClass}>
                                    Sampai Tanggal
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    min={startDate || undefined}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            <button
                                type="submit"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#842630] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                            >
                                <Icon name="filter" size={16} />
                                Terapkan Filter
                            </button>

                            <button
                                type="button"
                                onClick={resetFilter}
                                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </section>

                {/* Tabel */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-2 border-b border-gray-100 p-5 sm:flex-row sm:items-center md:px-6">
                        <div>
                            <h2 className="font-bold text-[#19191C]">
                                Riwayat Pengeluaran
                            </h2>
                            <p className="mt-0.5 text-xs text-gray-400">
                                Daftar seluruh transaksi pengeluaran RALING.
                            </p>
                        </div>

                        <span className="text-xs text-gray-400">
                            Menampilkan {expenseList.length} dari{" "}
                            {expenses?.total || 0} data
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[950px] text-left">
                            <thead className="bg-[#FAFAFA]">
                                <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                    <th className="px-6 py-3.5">No.</th>
                                    <th className="px-6 py-3.5">
                                        Nomor Pengeluaran
                                    </th>
                                    <th className="px-6 py-3.5">Tanggal</th>
                                    <th className="px-6 py-3.5">Keterangan</th>
                                    <th className="px-6 py-3.5">Kategori</th>
                                    <th className="px-6 py-3.5">Pembayaran</th>
                                    <th className="px-6 py-3.5 text-right">
                                        Nominal
                                    </th>
                                    <th className="px-6 py-3.5 text-center">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {expenseList.length > 0 ? (
                                    expenseList.map((expense, index) => (
                                        <tr
                                            key={expense.id}
                                            className="transition hover:bg-gray-50/60"
                                        >
                                            <td className="px-6 py-4 text-sm text-gray-400">
                                                {(expenses.current_page - 1) *
                                                    expenses.per_page +
                                                    index +
                                                    1}
                                            </td>

                                            <td className="px-6 py-4 text-xs font-bold text-[#842630]">
                                                {expense.expense_number}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                                                {formatDate(
                                                    expense.expense_date?.substring(
                                                        0,
                                                        10,
                                                    ),
                                                )}
                                            </td>

                                            <td className="max-w-[220px] px-6 py-4">
                                                <p className="truncate text-sm font-bold text-[#19191C]">
                                                    {expense.description}
                                                </p>
                                                {expense.notes && (
                                                    <p className="mt-0.5 truncate text-xs text-gray-400">
                                                        {expense.notes}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="inline-flex rounded-full bg-[#842630]/10 px-3 py-1 text-xs font-bold text-[#842630]">
                                                    {expense.category}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {paymentMethods.find(
                                                    (method) =>
                                                        method.value ===
                                                        expense.payment_method,
                                                )?.label ||
                                                    expense.payment_method}
                                            </td>

                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-bold text-[#19191C]">
                                                {formatRupiah(expense.amount)}
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex justify-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                expense,
                                                            )
                                                        }
                                                        title="Edit"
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
                                                                expense,
                                                            )
                                                        }
                                                        title="Hapus"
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
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="8"
                                            className="px-6 py-14 text-center"
                                        >
                                            <div className="mx-auto flex max-w-sm flex-col items-center">
                                                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                                    <Icon
                                                        name="receipt"
                                                        size={24}
                                                    />
                                                </div>
                                                <h4 className="text-sm font-semibold text-gray-700">
                                                    {hasFilter
                                                        ? "Pengeluaran tidak ditemukan"
                                                        : "Belum Ada Pengeluaran"}
                                                </h4>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    {hasFilter
                                                        ? "Coba ubah kata kunci atau filter yang dipakai."
                                                        : "Data pengeluaran belum tersedia. Silakan tambahkan pengeluaran baru."}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {paginationLinks.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-6 py-4">
                            <p className="text-xs text-gray-400">
                                Halaman {expenses.current_page} dari{" "}
                                {expenses.last_page}
                            </p>

                            <div className="flex flex-wrap gap-1">
                                {paginationLinks.map((link, index) => (
                                    <button
                                        key={index}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.visit(link.url, {
                                                preserveScroll: true,
                                                preserveState: true,
                                            })
                                        }
                                        className={`min-w-9 rounded-xl px-3 py-2 text-sm transition ${
                                            link.active
                                                ? "bg-[#842630] font-semibold text-white"
                                                : link.url
                                                  ? "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                                  : "cursor-not-allowed text-gray-300"
                                        }`}
                                    >
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {/* MODAL TAMBAH / EDIT */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#19191C]/60 p-4 backdrop-blur-sm"
                    onClick={closeModal}
                >
                    <div
                        className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header modal */}
                        <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-6 py-5">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                                    <Icon name="wallet" size={20} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-[#19191C]">
                                        {editingExpense
                                            ? "Edit Pengeluaran"
                                            : "Tambah Pengeluaran"}
                                    </h2>
                                    <p className="mt-0.5 text-xs text-gray-400">
                                        Lengkapi informasi pengeluaran
                                        operasional.
                                    </p>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                aria-label="Tutup"
                                className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                            >
                                <Icon name="close" size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                                <div>
                                    <label className={labelClass}>
                                        Kategori Pengeluaran
                                        <Required />
                                    </label>
                                    <input
                                        list="expense-categories"
                                        type="text"
                                        value={data.category}
                                        onChange={(e) =>
                                            setData("category", e.target.value)
                                        }
                                        placeholder="Pilih atau masukkan kategori"
                                        className={inputClass}
                                        required
                                    />
                                    <datalist id="expense-categories">
                                        {allCategories.map((item) => (
                                            <option key={item} value={item} />
                                        ))}
                                    </datalist>
                                    <FieldError>{errors.category}</FieldError>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Keterangan Pengeluaran
                                        <Required />
                                    </label>
                                    <input
                                        type="text"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        placeholder="Contoh: Pembelian mie dan bumbu"
                                        className={inputClass}
                                        required
                                    />
                                    <FieldError>
                                        {errors.description}
                                    </FieldError>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className={labelClass}>
                                            Nominal Pengeluaran
                                            <Required />
                                        </label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-400">
                                                Rp
                                            </span>
                                            <input
                                                type="number"
                                                min="1"
                                                step="1"
                                                value={data.amount}
                                                onChange={(e) =>
                                                    setData(
                                                        "amount",
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="0"
                                                className={`${inputClass} pl-11`}
                                                required
                                            />
                                        </div>
                                        {data.amount > 0 && (
                                            <p className="mt-2 text-xs font-semibold text-[#842630]">
                                                {formatRupiah(data.amount)}
                                            </p>
                                        )}
                                        <FieldError>{errors.amount}</FieldError>
                                    </div>

                                    <div>
                                        <label className={labelClass}>
                                            Tanggal Pengeluaran
                                            <Required />
                                        </label>
                                        <input
                                            type="date"
                                            value={data.expense_date}
                                            onChange={(e) =>
                                                setData(
                                                    "expense_date",
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            required
                                        />
                                        <FieldError>
                                            {errors.expense_date}
                                        </FieldError>
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Metode Pembayaran
                                        <Required />
                                    </label>
                                    <SelectField
                                        value={data.payment_method}
                                        onChange={(e) =>
                                            setData(
                                                "payment_method",
                                                e.target.value,
                                            )
                                        }
                                        required
                                    >
                                        {paymentMethods.map((method) => (
                                            <option
                                                key={method.value}
                                                value={method.value}
                                            >
                                                {method.label}
                                            </option>
                                        ))}
                                    </SelectField>
                                    <FieldError>
                                        {errors.payment_method}
                                    </FieldError>
                                </div>

                                <div>
                                    <label className={labelClass}>
                                        Catatan Tambahan
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={data.notes}
                                        onChange={(e) =>
                                            setData("notes", e.target.value)
                                        }
                                        placeholder="Tambahkan catatan jika diperlukan..."
                                        className={`${inputClass} resize-none`}
                                    />
                                    <FieldError>{errors.notes}</FieldError>
                                </div>
                            </div>

                            {/* Footer modal */}
                            <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-100 bg-[#FAFAFA] px-6 py-4 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={processing}
                                    className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[#842630] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:shadow-none"
                                >
                                    {processing
                                        ? "Menyimpan..."
                                        : editingExpense
                                          ? "Simpan Perubahan"
                                          : "Simpan Pengeluaran"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
