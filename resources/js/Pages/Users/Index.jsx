import React, { useMemo, useState } from "react";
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
        crown: (
            <>
                <path d="m2 8 5 4 5-8 5 8 5-4-2 12H4L2 8Z" />
                <path d="M4 20h16" />
            </>
        ),
        admin: (
            <>
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </>
        ),
        cashier: (
            <>
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M7 9h10M7 13h2m3 0h2m3 0h.01M7 17h10" />
            </>
        ),
        plus: <path d="M12 5v14M5 12h14" />,
        search: (
            <>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
            </>
        ),
        edit: (
            <>
                <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                <path d="M10 11v5m4-5v5" />
            </>
        ),
        close: <path d="m18 6-12 12M6 6l12 12" />,
        check: <path d="m5 12 5 5 9-10" />,
        lock: (
            <>
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 1 1 8 0v3" />
            </>
        ),
        eye: (
            <>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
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

const StatCard = ({ title, value, description, icon, tone }) => (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${tone}`}>
            <Icon name={icon} size={22} />
        </div>
        <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-400">{title}</p>
            <p className="mt-1 text-xl font-extrabold text-[#19191C]">
                {value}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">{description}</p>
        </div>
    </div>
);

const roleConfig = {
    admin: {
        label: "Admin",
        className: "bg-blue-50 text-blue-700",
    },
    kasir: {
        label: "Kasir",
        className: "bg-amber-50 text-amber-700",
    },
    super_admin: {
        label: "Super Admin",
        className: "bg-purple-50 text-purple-700",
    },
};

const initialForm = {
    name: "",
    email: "",
    password: "",
    role: "kasir",
};

function UserModal({ show, onClose, user }) {
    const isEdit = Boolean(user);

    const { data, setData, post, put, processing, errors, reset, clearErrors } =
        useForm(initialForm);

    React.useEffect(() => {
        if (!show) return;

        clearErrors();

        setData({
            name: user?.name || "",
            email: user?.email || "",
            password: "",
            role: user?.role || "kasir",
        });
    }, [show, user?.id]);

    if (!show) return null;

    const submit = (e) => {
        e.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        };

        if (isEdit) {
            put(route("users.update", user.id), options);
        } else {
            post(route("users.store"), options);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !processing) onClose();
            }}
        >
            <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                    <div>
                        <h3 className="text-lg font-bold text-[#19191C]">
                            {isEdit ? "Edit Pengguna" : "Tambah Pengguna"}
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                            {isEdit
                                ? "Perbarui informasi akun pengguna."
                                : "Buat akun pengguna baru untuk RALING."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={processing}
                        className="rounded-xl bg-gray-100 p-2 text-gray-500 transition hover:bg-gray-200"
                    >
                        <Icon name="close" size={18} />
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-5 p-6">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Nama Lengkap
                        </label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData("name", e.target.value)}
                            placeholder="Masukkan nama lengkap"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        />
                        {errors.name && (
                            <p className="mt-1.5 text-xs text-red-500">{errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Email
                        </label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData("email", e.target.value)}
                            placeholder="contoh@email.com"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        />
                        {errors.email && (
                            <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Password {isEdit && "(Opsional)"}
                        </label>
                        <input
                            type="password"
                            value={data.password}
                            onChange={(e) => setData("password", e.target.value)}
                            placeholder={
                                isEdit
                                    ? "Kosongkan jika tidak ingin mengubah"
                                    : "Minimal 8 karakter"
                            }
                            autoComplete="new-password"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        />
                        {errors.password && (
                            <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Role Pengguna
                        </label>
                        <select
                            value={data.role}
                            onChange={(e) => setData("role", e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10"
                        >
                            <option value="kasir">Kasir</option>
                            <option value="admin">Admin</option>
                        </select>
                        {errors.role && (
                            <p className="mt-1.5 text-xs text-red-500">{errors.role}</p>
                        )}
                        <p className="mt-2 text-xs text-gray-400">
                            Super Admin tidak dapat dibuat melalui formulir ini.
                        </p>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[#842630] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27] disabled:opacity-60"
                        >
                            {processing
                                ? "Menyimpan..."
                                : isEdit
                                  ? "Simpan Perubahan"
                                  : "Tambah Pengguna"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const thClass =
    "px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gray-500";

export default function Index({ users = [], stats = {} }) {
    const { flash } = usePage().props;
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState({
        open: false,
        user: null,
    });

    const openCreate = () => setModal({ open: true, user: null });
    const openEdit = (user) => setModal({ open: true, user });
    const closeModal = () => setModal({ open: false, user: null });

    const filteredUsers = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return users;

        return users.filter((user) =>
            [user.name, user.email, user.role].some((value) =>
                String(value || "").toLowerCase().includes(keyword),
            ),
        );
    }, [users, search]);

    const deleteUser = (user) => {
        if (
            !confirm(
                `Apakah kamu yakin ingin menghapus akun "${user.name}"? Tindakan ini tidak dapat dibatalkan.`,
            )
        ) {
            return;
        }

        router.delete(route("users.destroy", user.id), {
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout
            title="Manajemen User"
            subtitle="Kelola akun dan hak akses pengguna RALING"
        >
            <Head title="Manajemen User - RALING" />

            <div className="space-y-6 pb-10">
                {/* BREADCRUMB DAN AKSI */}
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
                            Manajemen User
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                    >
                        <Icon name="plus" size={16} />
                        Tambah Pengguna
                    </button>
                </div>

                {/* FLASH MESSAGE */}
                {flash?.success && (
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100">
                            <Icon name="check" size={15} />
                        </span>
                        {flash.success}
                    </div>
                )}

                {/* STATISTIK */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Pengguna"
                        value={stats.totalUsers ?? 0}
                        description="Seluruh akun terdaftar"
                        icon="users"
                        tone="bg-[#842630]/10 text-[#842630]"
                    />
                    <StatCard
                        title="Super Admin"
                        value={stats.totalSuperAdmin ?? 0}
                        description="Pengelola utama sistem"
                        icon="crown"
                        tone="bg-purple-50 text-purple-600"
                    />
                    <StatCard
                        title="Admin"
                        value={stats.totalAdmin ?? 0}
                        description="Pengelola operasional toko"
                        icon="admin"
                        tone="bg-blue-50 text-blue-600"
                    />
                    <StatCard
                        title="Kasir"
                        value={stats.totalKasir ?? 0}
                        description="Petugas transaksi penjualan"
                        icon="cashier"
                        tone="bg-amber-50 text-amber-600"
                    />
                </div>

                {/* TABEL PENGGUNA */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="flex flex-col justify-between gap-4 border-b border-gray-100 px-6 py-5 lg:flex-row lg:items-center">
                        <div>
                            <div className="flex items-center gap-3">
                                <h2 className="font-bold text-[#19191C]">
                                    Semua Pengguna
                                </h2>
                                <span className="rounded-full bg-[#842630]/10 px-3 py-1.5 text-xs font-bold text-[#842630]">
                                    {filteredUsers.length} Pengguna
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-gray-400">
                                Daftar akun Admin dan Kasir yang terdaftar di RALING.
                            </p>
                        </div>

                        <div className="relative">
                            <Icon
                                name="search"
                                size={16}
                                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                            />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, email, atau role..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10 sm:w-80"
                            />
                        </div>
                    </div>

                    {filteredUsers.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-[#FAFAFA]">
                                    <tr>
                                        <th className={`${thClass} w-16`}>No</th>
                                        <th className={thClass}>Nama Pengguna</th>
                                        <th className={thClass}>Email</th>
                                        <th className={thClass}>Role</th>
                                        <th className={thClass}>Tanggal Bergabung</th>
                                        <th className={`${thClass} text-center`}>Aksi</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {filteredUsers.map((user, index) => {
                                        const role =
                                            roleConfig[user.role] || roleConfig.kasir;

                                        return (
                                            <tr
                                                key={user.id}
                                                className="transition hover:bg-gray-50/60"
                                            >
                                                <td className="px-6 py-4 text-sm text-gray-400">
                                                    {index + 1}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#842630]/10 text-sm font-bold text-[#842630]">
                                                            {user.name
                                                                ?.charAt(0)
                                                                .toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-bold text-[#19191C]">
                                                                {user.name}
                                                            </p>
                                                            <p className="text-xs text-gray-400">
                                                                ID Pengguna #{user.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {user.email}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${role.className}`}>
                                                        {role.label}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {user.created_at
                                                        ? new Date(user.created_at).toLocaleDateString(
                                                              "id-ID",
                                                              {
                                                                  day: "numeric",
                                                                  month: "long",
                                                                  year: "numeric",
                                                              },
                                                          )
                                                        : "-"}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEdit(user)}
                                                            title="Edit pengguna"
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                                                        >
                                                            <Icon name="edit" size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => deleteUser(user)}
                                                            title="Hapus pengguna"
                                                            className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-100"
                                                        >
                                                            <Icon name="trash" size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="px-6 py-14 text-center">
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
                                <Icon name="users" size={24} />
                            </div>
                            <h4 className="mt-3 text-sm font-semibold text-gray-700">
                                {users.length === 0
                                    ? "Belum Ada Pengguna"
                                    : "Pengguna Tidak Ditemukan"}
                            </h4>
                            <p className="mt-1 text-xs text-gray-400">
                                {users.length === 0
                                    ? "Silakan tambahkan akun Admin atau Kasir pertama."
                                    : "Coba gunakan kata kunci pencarian lain."}
                            </p>
                            {users.length === 0 && (
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27]"
                                >
                                    <Icon name="plus" size={16} />
                                    Tambah Pengguna
                                </button>
                            )}
                        </div>
                    )}

                    <div className="border-t border-gray-100 px-6 py-4">
                        <p className="text-xs text-gray-400">
                            Menampilkan {filteredUsers.length} dari {users.length} pengguna.
                            Akun Super Admin dilindungi dan tidak ditampilkan dalam tabel ini.
                        </p>
                    </div>
                </section>
            </div>

            <UserModal
                show={modal.open}
                onClose={closeModal}
                user={modal.user}
            />
        </AdminLayout>
    );
}
