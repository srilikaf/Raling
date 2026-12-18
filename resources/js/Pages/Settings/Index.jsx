import React, { useEffect, useState } from "react";
import { Head, Link, useForm, usePage } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const Icon = ({ name, size = 20, className = "" }) => {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
    };

    const icons = {
        store: (
            <>
                <path d="M3 9l1.5-5h15L21 9" />
                <path d="M4 9v11h16V9" />
                <path d="M9 20v-6h6v6" />
                <path d="M3 9c0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0 0 2 3 2 3 0" />
            </>
        ),
        map: (
            <>
                <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" />
                <path d="M9 3v15" />
                <path d="M15 6v15" />
            </>
        ),
        phone: (
            <>
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 3a2 2 0 0 1-.6 1.9L7.1 10.5a16 16 0 0 0 6 6l1.9-1.9a2 2 0 0 1 1.9-.6l3 .5a2 2 0 0 1 2.1 2.4z" />
            </>
        ),
        mail: (
            <>
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
            </>
        ),
        image: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
            </>
        ),
        upload: (
            <>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m17 8-5-5-5 5" />
                <path d="M12 3v12" />
            </>
        ),
        check: <path d="m5 12 4 4L19 6" />,
        arrow: <path d="m9 18 6-6-6-6" />,
        info: (
            <>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
            </>
        ),
        trash: (
            <>
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
            </>
        ),
    };

    return <svg {...common}>{icons[name]}</svg>;
};

const InputField = ({
    label,
    name,
    value,
    onChange,
    error,
    placeholder,
    type = "text",
    icon,
    rows,
}) => {
    const inputClass = `w-full rounded-xl border ${
        error ? "border-red-400" : "border-gray-200"
    } bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10`;

    return (
        <div>
            <label
                htmlFor={name}
                className="mb-2 block text-sm font-semibold text-gray-700"
            >
                {label}
            </label>

            <div className="relative">
                {icon && (
                    <div className="pointer-events-none absolute left-4 top-3.5 text-gray-400">
                        <Icon name={icon} size={17} />
                    </div>
                )}

                {rows ? (
                    <textarea
                        id={name}
                        name={name}
                        rows={rows}
                        value={value ?? ""}
                        onChange={onChange}
                        placeholder={placeholder}
                        className={`${inputClass} ${icon ? "pl-11" : ""}`}
                    />
                ) : (
                    <input
                        id={name}
                        name={name}
                        type={type}
                        value={value ?? ""}
                        onChange={onChange}
                        placeholder={placeholder}
                        className={`${inputClass} ${icon ? "pl-11" : ""}`}
                    />
                )}
            </div>

            {error && (
                <p className="mt-1.5 text-xs font-medium text-red-500">
                    {error}
                </p>
            )}
        </div>
    );
};

export default function Index({ setting }) {
    const { flash = {} } = usePage().props;

    const { data, setData, post, processing, errors, reset } = useForm({
        _method: "put",
        store_name: setting?.store_name || "RALING",
        description: setting?.description || "",
        address: setting?.address || "",
        phone: setting?.phone || "",
        email: setting?.email || "",
        logo: null,
    });

    const [preview, setPreview] = useState(
        setting?.logo ? `/storage/${setting.logo}` : null,
    );

    const [fileName, setFileName] = useState("");

    useEffect(() => {
        return () => {
            if (preview?.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(name, value);
    };

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("File harus berupa gambar.");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Ukuran logo maksimal 2 MB.");
            e.target.value = "";
            return;
        }

        setData("logo", file);
        setFileName(file.name);
        setPreview(URL.createObjectURL(file));
    };

    const removeLogo = () => {
        setData("logo", null);
        setFileName("");
        setPreview(setting?.logo ? `/storage/${setting.logo}` : null);

        const input = document.getElementById("logo");
        if (input) input.value = "";
    };

    const submit = (e) => {
        e.preventDefault();

        post(route("settings.update"), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    return (
        <AdminLayout
            title="Pengaturan Toko"
            subtitle="Kelola identitas dan informasi toko RALING"
        >
            <Head title="Pengaturan Toko - RALING" />

            <div className="space-y-7">
                {/* Breadcrumb */}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <Link
                        href="/dashboard"
                        className="text-gray-400 transition hover:text-[#842630]"
                    >
                        Workspace
                    </Link>

                    <Icon name="arrow" size={14} />

                    <span className="font-semibold text-[#842630]">
                        Pengaturan Toko
                    </span>
                </div>

                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold text-gray-900">
                                Pengaturan Toko
                            </h1>
                            <span className="rounded-full bg-[#842630]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#842630]">
                                Settings
                            </span>
                        </div>

                        <p className="mt-1.5 text-sm text-gray-500">
                            Atur informasi bisnis yang akan ditampilkan pada
                            invoice dan halaman lainnya.
                        </p>
                    </div>
                </div>

                {/* Success Message */}
                {flash.success && (
                    <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100">
                            <Icon name="check" size={17} />
                        </div>
                        <p className="font-medium">{flash.success}</p>
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                        {/* Main Form */}
                        <div className="space-y-6 xl:col-span-2">
                            {/* Store Identity */}
                            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                                        <Icon name="store" size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-gray-800">
                                            Identitas Toko
                                        </h2>
                                        <p className="mt-0.5 text-xs text-gray-400">
                                            Informasi utama bisnis RALING.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5 p-5 sm:p-6">
                                    <InputField
                                        label="Nama Toko"
                                        name="store_name"
                                        value={data.store_name}
                                        onChange={handleChange}
                                        error={errors.store_name}
                                        placeholder="Contoh: RALING"
                                        icon="store"
                                    />

                                    <InputField
                                        label="Deskripsi Toko"
                                        name="description"
                                        value={data.description}
                                        onChange={handleChange}
                                        error={errors.description}
                                        placeholder="Ceritakan sedikit tentang toko Anda..."
                                        rows={4}
                                    />
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5 sm:px-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                                        <Icon name="map" size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-gray-800">
                                            Informasi Kontak
                                        </h2>
                                        <p className="mt-0.5 text-xs text-gray-400">
                                            Alamat dan informasi komunikasi
                                            toko.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-5 p-5 sm:p-6">
                                    <InputField
                                        label="Alamat Toko"
                                        name="address"
                                        value={data.address}
                                        onChange={handleChange}
                                        error={errors.address}
                                        placeholder="Masukkan alamat lengkap toko..."
                                        icon="map"
                                        rows={3}
                                    />

                                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                                        <InputField
                                            label="Nomor WhatsApp"
                                            name="phone"
                                            value={data.phone}
                                            onChange={handleChange}
                                            error={errors.phone}
                                            placeholder="08xxxxxxxxxx"
                                            icon="phone"
                                        />

                                        <InputField
                                            label="Email Toko"
                                            name="email"
                                            value={data.email}
                                            onChange={handleChange}
                                            error={errors.email}
                                            placeholder="email@contoh.com"
                                            type="email"
                                            icon="mail"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Logo Sidebar */}
                        <div className="space-y-6">
                            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                                <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-5">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#842630]/10 text-[#842630]">
                                        <Icon name="image" size={20} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-gray-800">
                                            Logo Toko
                                        </h2>
                                        <p className="mt-0.5 text-xs text-gray-400">
                                            Identitas visual RALING.
                                        </p>
                                    </div>
                                </div>

                                <div className="p-5">
                                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-5">
                                        {preview ? (
                                            <div className="relative">
                                                <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                                                    <img
                                                        src={preview}
                                                        alt="Preview logo toko"
                                                        className="h-full w-full object-contain"
                                                    />
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-2xl bg-[#842630]/10 text-[#842630]">
                                                <Icon name="store" size={42} />
                                                <span className="mt-2 text-xs font-bold tracking-widest">
                                                    RALING
                                                </span>
                                            </div>
                                        )}

                                        <p className="mt-4 text-sm font-semibold text-gray-700">
                                            {preview
                                                ? "Logo Toko"
                                                : "Belum Ada Logo"}
                                        </p>

                                        <p className="mt-1 text-center text-xs text-gray-400">
                                            Format JPG, PNG, atau WEBP
                                        </p>
                                    </div>

                                    <label
                                        htmlFor="logo"
                                        className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#842630] bg-white px-4 py-3 text-sm font-semibold text-[#842630] transition hover:bg-[#842630] hover:text-white"
                                    >
                                        <Icon name="upload" size={17} />
                                        Pilih Logo
                                    </label>

                                    <input
                                        id="logo"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleLogoChange}
                                        className="hidden"
                                    />

                                    {fileName && (
                                        <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-2">
                                            <p className="truncate text-xs text-gray-600">
                                                {fileName}
                                            </p>

                                            <button
                                                type="button"
                                                onClick={removeLogo}
                                                className="shrink-0 text-red-500 hover:text-red-700"
                                                title="Batalkan logo baru"
                                            >
                                                <Icon name="trash" size={16} />
                                            </button>
                                        </div>
                                    )}

                                    {errors.logo && (
                                        <p className="mt-2 text-xs text-red-500">
                                            {errors.logo}
                                        </p>
                                    )}

                                    <div className="mt-4 flex gap-2 rounded-xl bg-blue-50 p-3 text-blue-700">
                                        <Icon
                                            name="info"
                                            size={17}
                                            className="mt-0.5 shrink-0"
                                        />
                                        <p className="text-xs leading-relaxed">
                                            Ukuran maksimal logo adalah 2 MB.
                                            Gunakan gambar dengan latar
                                            transparan agar tampil lebih rapi.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Store Preview */}
                            <div className="rounded-2xl bg-[#19191C] p-5 text-white shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white">
                                        {preview ? (
                                            <img
                                                src={preview}
                                                alt="Logo"
                                                className="h-full w-full object-contain p-1"
                                            />
                                        ) : (
                                            <Icon
                                                name="store"
                                                size={22}
                                                className="text-[#842630]"
                                            />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-bold">
                                            {data.store_name || "RALING"}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            Store Preview
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-white/10 pt-4">
                                    <p className="text-xs leading-relaxed text-gray-400">
                                        {data.description ||
                                            "Deskripsi toko akan tampil di sini."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="flex flex-col-reverse justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:px-6">
                        <p className="text-xs text-gray-400">
                            Pastikan informasi toko sudah benar sebelum
                            menyimpan.
                        </p>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? (
                                <>
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                    Menyimpan...
                                </>
                            ) : (
                                <>
                                    <Icon name="check" size={18} />
                                    Simpan Pengaturan
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
