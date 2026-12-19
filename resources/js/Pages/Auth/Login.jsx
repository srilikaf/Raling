import { useEffect, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";

export default function Login({ status, canResetPassword }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });

    useEffect(() => {
        return () => reset("password");
    }, []);

    const submit = (e) => {
        e.preventDefault();
        post(route("login"));
    };

    return (
        <>
            <Head title="Login Admin - RALING" />

            <div className="min-h-screen flex bg-[#F8F5F0]">
                {/* PANEL KIRI */}
                <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#842630]">
                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-40"
                        style={{
                            backgroundImage:
                                "url('https://images.unsplash.com/photo-1569718212165-3a8278d5f624?q=85&w=1400&auto=format&fit=crop')",
                        }}
                    />

                    <div className="absolute inset-0 bg-gradient-to-br from-[#5C1720]/95 via-[#842630]/80 to-[#4A1018]/90" />

                    <div className="relative z-10 flex flex-col justify-between w-full p-12 xl:p-16">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
                                    <span className="text-2xl">🍜</span>
                                </div>

                                <div>
                                    <h1 className="text-3xl font-black tracking-[0.2em] text-white">
                                        RALING
                                    </h1>
                                    <p className="text-xs tracking-[0.3em] text-white/70 uppercase">
                                        Ramen Keliling
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="max-w-lg">
                            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-medium mb-6">
                                <span className="w-2 h-2 rounded-full bg-green-400" />
                                SISTEM MANAJEMEN RALING
                            </span>

                            <h2 className="text-4xl xl:text-5xl font-bold text-white leading-tight">
                                Pedasnya
                                <br />
                                <span className="text-[#F5C6A5]">
                                    Bikin Nagih!
                                </span>
                            </h2>

                            <p className="text-white/75 text-base leading-relaxed mt-6 max-w-md">
                                Selamat datang di sistem manajemen RALING.
                                Kelola bisnis, produk, transaksi, dan laporan
                                penjualan dengan lebih mudah dalam satu tempat.
                            </p>

                            <div className="mt-10 flex items-center gap-4">
                                <div className="h-[2px] w-12 bg-[#F5C6A5]" />
                                <p className="text-white/60 text-xs tracking-[0.25em] uppercase">
                                    Taste The Spicy Experience
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-white/50 text-xs">
                            <p>© {new Date().getFullYear()} RALING</p>
                            <p>Ramen Keliling</p>
                        </div>
                    </div>
                </div>

                {/* PANEL KANAN */}
                <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 sm:px-12">
                    <div className="w-full max-w-md">
                        {/* LOGO MOBILE */}
                        <div className="lg:hidden text-center mb-10">
                            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#842630] flex items-center justify-center shadow-lg shadow-[#842630]/20">
                                <span className="text-3xl">🍜</span>
                            </div>

                            <h1 className="text-2xl font-black tracking-[0.2em] text-[#842630] mt-4">
                                RALING
                            </h1>

                            <p className="text-xs text-gray-500 tracking-[0.25em] uppercase mt-1">
                                Ramen Keliling
                            </p>
                        </div>

                        <div className="mb-9">
                            <p className="text-sm font-semibold text-[#842630] tracking-widest uppercase mb-3">
                                Welcome Back
                            </p>

                            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">
                                Selamat Datang!
                            </h2>

                            <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                                Silakan masuk menggunakan akun Anda untuk
                                mengakses Dashboard RALING.
                            </p>
                        </div>

                        {status && (
                            <div className="mb-5 rounded-xl bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700">
                                {status}
                            </div>
                        )}

                        <form onSubmit={submit} className="space-y-5">
                            {/* EMAIL */}
                            <div>
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-semibold text-gray-700 mb-2"
                                >
                                    Alamat Email
                                </label>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M3 7l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                            />
                                        </svg>
                                    </div>

                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        value={data.email}
                                        onChange={(e) =>
                                            setData("email", e.target.value)
                                        }
                                        placeholder="nama@email.com"
                                        autoComplete="username"
                                        autoFocus
                                        required
                                        className={`w-full h-14 pl-12 pr-4 rounded-xl border bg-white text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-4 focus:ring-[#842630]/10 focus:border-[#842630] ${
                                            errors.email
                                                ? "border-red-400"
                                                : "border-gray-200"
                                        }`}
                                    />
                                </div>

                                {errors.email && (
                                    <p className="text-xs text-red-500 mt-2">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-semibold text-gray-700"
                                    >
                                        Password
                                    </label>

                                    {canResetPassword && (
                                        <Link
                                            href={route("password.request")}
                                            className="text-xs font-semibold text-[#842630] hover:text-[#5C1720] transition"
                                        >
                                            Lupa Password?
                                        </Link>
                                    )}
                                </div>

                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <rect
                                                x="4"
                                                y="10"
                                                width="16"
                                                height="11"
                                                rx="2"
                                                strokeWidth="1.8"
                                            />
                                            <path
                                                d="M8 10V7a4 4 0 018 0v3"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </div>

                                    <input
                                        id="password"
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        name="password"
                                        value={data.password}
                                        onChange={(e) =>
                                            setData("password", e.target.value)
                                        }
                                        placeholder="Masukkan password"
                                        autoComplete="current-password"
                                        required
                                        className={`w-full h-14 pl-12 pr-12 rounded-xl border bg-white text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400 focus:ring-4 focus:ring-[#842630]/10 focus:border-[#842630] ${
                                            errors.password
                                                ? "border-red-400"
                                                : "border-gray-200"
                                        }`}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword(!showPassword)
                                        }
                                        className="absolute inset-y-0 right-0 px-4 flex items-center text-gray-400 hover:text-[#842630] transition"
                                        aria-label={
                                            showPassword
                                                ? "Sembunyikan password"
                                                : "Tampilkan password"
                                        }
                                    >
                                        {showPassword ? (
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.7 10.7 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.5 3.4M6.2 6.2C3.9 7.7 2.8 10 2.5 12c1 2.5 4.5 7 9.5 7 1.3 0 2.5-.3 3.6-.8"
                                                />
                                            </svg>
                                        ) : (
                                            <svg
                                                className="w-5 h-5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeWidth="1.8"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"
                                                />
                                                <circle
                                                    cx="12"
                                                    cy="12"
                                                    r="3"
                                                    strokeWidth="1.8"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="text-xs text-red-500 mt-2">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            {/* REMEMBER ME */}
                            <div className="flex items-center">
                                <input
                                    id="remember"
                                    type="checkbox"
                                    checked={data.remember}
                                    onChange={(e) =>
                                        setData("remember", e.target.checked)
                                    }
                                    className="w-4 h-4 rounded border-gray-300 text-[#842630] focus:ring-[#842630] cursor-pointer"
                                />

                                <label
                                    htmlFor="remember"
                                    className="ml-3 text-sm text-gray-600 cursor-pointer"
                                >
                                    Ingat saya
                                </label>
                            </div>

                            {/* LOGIN BUTTON */}
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full h-14 rounded-xl bg-[#842630] text-white font-bold text-sm tracking-wide shadow-lg shadow-[#842630]/20 hover:bg-[#6D1D26] hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {processing ? (
                                    <span className="flex items-center justify-center gap-3">
                                        <span className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                                        Sedang Masuk...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        Masuk ke Dashboard
                                        <svg
                                            className="w-5 h-5"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                d="M5 12h14m-6-6l6 6-6 6"
                                            />
                                        </svg>
                                    </span>
                                )}
                            </button>
                        </form>

                        <div className="mt-10 pt-6 border-t border-gray-200">
                            <p className="text-center text-xs text-gray-400">
                                © {new Date().getFullYear()} RALING - Ramen
                                Keliling.
                                <br />
                                All Rights Reserved.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
