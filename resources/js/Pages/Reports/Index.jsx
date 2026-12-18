import React, { useMemo } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

const paymentLabels = {
    cash: "Tunai",
    transfer: "Transfer Bank",
    qris: "QRIS",
    debit: "Debit",
};

const Icon = ({ name, size = 20, className = "" }) => {
    const icons = {
        wallet: (
            <>
                <rect x="2" y="5" width="20" height="15" rx="2" />
                <path d="M2 9h20M16 14h.01M6 5V3h13" />
            </>
        ),
        receipt: (
            <>
                <path d="M4 2v20l3-2 3 2 3-2 3 2 4-2V2l-4 2-3-2-3 2-3-2z" />
                <path d="M8 9h8M8 13h8M8 17h4" />
            </>
        ),
        chart: (
            <>
                <path d="M3 3v18h18" />
                <path d="m7 14 4-4 4 3 6-7" />
            </>
        ),
        calendar: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
            </>
        ),
        download: (
            <>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5M12 15V3" />
            </>
        ),
        package: (
            <>
                <path d="m12 3 9 5-9 5-9-5z" />
                <path d="M3 8v9l9 5 9-5V8M12 13v9" />
            </>
        ),
        filter: <path d="M4 7h16M7 12h10M10 17h4" />,
        refresh: (
            <>
                <path d="M20 7v5h-5M4 17v-5h5" />
                <path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" />
            </>
        ),
        money: (
            <>
                <circle cx="12" cy="12" r="9" />
                <path d="M16 9c-.6-1-1.7-1.5-3.2-1.5-1.6 0-2.8.8-2.8 2s1.2 1.8 3 2.2 3 1 3 2.3-1.3 2.5-3.2 2.5c-1.5 0-2.7-.6-3.4-1.6M12 5.5v13" />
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
            {icons[name] || icons.chart}
        </svg>
    );
};

const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value || 0));

const formatNumber = (value) =>
    new Intl.NumberFormat("id-ID").format(Number(value || 0));

const formatDate = (value) => {
    if (!value) return "-";

    return new Date(value + "T00:00:00").toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatDateTime = (value) => {
    if (!value) return "-";

    return new Date(value).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const escapeHtml = (value) =>
    String(value ?? "").replace(
        /[&<>"']/g,
        (char) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;",
            })[char],
    );

// =====================================================
// CETAK LAPORAN PDF
// =====================================================

const printReport = ({
    filters,
    summary,
    dailySales,
    monthlySales,
    dailyExpenses,
    monthlyExpenses,
    topProducts,
    recentTransactions,
    recentExpenses,
}) => {
    const rupiah = formatRupiah;

    const longDate = (value) => {
        if (!value) return "-";

        return new Date(value + "T00:00:00").toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        });
    };

    const periodText =
        filters?.start_date || filters?.end_date
            ? `${longDate(filters?.start_date)} – ${longDate(filters?.end_date)}`
            : "Semua periode";

    const table = (headers, items, columns) => `
        <table>
            <thead>
                <tr>
                    ${headers
                        .map(
                            (header, index) =>
                                `<th class="${columns[index].cls || ""}">${escapeHtml(header)}</th>`,
                        )
                        .join("")}
                </tr>
            </thead>
            <tbody>
                ${
                    items.length
                        ? items
                              .map(
                                  (item, index) => `
                    <tr>
                        ${columns
                            .map(
                                (column) =>
                                    `<td class="${column.cls || ""}">${escapeHtml(column.render(item, index))}</td>`,
                            )
                            .join("")}
                    </tr>`,
                              )
                              .join("")
                        : `<tr><td colspan="${headers.length}" class="empty">Tidak ada data.</td></tr>`
                }
            </tbody>
        </table>`;

    const chart = (data, color, emptyText) => {
        const maxValue = Math.max(
            ...data.map((item) => Number(item.total || 0)),
            1,
        );

        if (!data.some((item) => Number(item.total || 0) > 0)) {
            return `<div class="empty-box">${emptyText}</div>`;
        }

        const dense = data.length > 16;

        return `
            <div class="chart">
                ${data
                    .map((item) => {
                        const value = Number(item.total || 0);
                        const height =
                            value > 0
                                ? Math.max((value / maxValue) * 100, 3)
                                : 1;

                        const label = dense
                            ? String(item.label || "").split(" ")[0]
                            : item.label;

                        return `
                            <div class="bar-col">
                                <div class="bar-wrap">
                                    <div class="bar" style="height:${height}%;background:${color}"></div>
                                </div>
                                <div class="bar-label">${escapeHtml(label)}</div>
                            </div>`;
                    })
                    .join("")}
            </div>`;
    };

    const soldDays = dailySales.filter((item) => Number(item.total || 0) > 0);

    const expenseDays = dailyExpenses.filter(
        (item) => Number(item.total || 0) > 0,
    );

    const splitTable = (items, headers, columns) => {
        const half = Math.ceil(items.length / 2);

        if (items.length <= 6) {
            return table(headers, items, columns);
        }

        return `
            <div class="two-col">
                ${table(headers, items.slice(0, half), columns)}
                ${table(headers, items.slice(half), columns)}
            </div>`;
    };

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Laporan Keuangan RALING</title>
<style>
    @page { size: A4; margin: 14mm; }

    * { box-sizing: border-box; }

    body {
        margin: 0;
        font-family: "Segoe UI", Arial, sans-serif;
        color: #19191C;
        font-size: 10px;
        line-height: 1.45;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        padding-bottom: 12px;
        border-bottom: 3px solid #842630;
    }

    .brand {
        color: #842630;
        font-size: 26px;
        font-weight: 800;
        letter-spacing: 3px;
    }

    .brand-sub {
        color: #888;
        font-size: 9px;
        letter-spacing: 3px;
    }

    .doc-title { text-align: right; }
    .doc-title h1 { margin: 0; font-size: 16px; }
    .doc-title p { margin: 3px 0 0; color: #888; }

    .meta {
        display: flex;
        gap: 10px;
        margin: 14px 0;
    }

    .meta div {
        flex: 1;
        padding: 8px 10px;
        background: #fafafa;
        border: 1px solid #eee;
        border-left: 3px solid #842630;
    }

    .meta small {
        display: block;
        color: #888;
        font-size: 8px;
        text-transform: uppercase;
    }

    .meta strong { font-size: 10px; }

    .section {
        margin-top: 18px;
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .section-title {
        margin: 0 0 8px;
        color: #842630;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 1px;
        text-transform: uppercase;
    }

    .summary {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 9px;
    }

    .card {
        padding: 11px;
        border: 1px solid #e8e8e8;
        border-radius: 7px;
    }

    .card small {
        display: block;
        margin-bottom: 5px;
        color: #888;
        font-size: 8px;
    }

    .card strong { font-size: 13px; }
    .card.primary { background: #842630; color: white; }
    .card.primary small { color: #eee; }
    .card.green { background: #ecfdf5; border-color: #bbf7d0; }
    .card.green strong { color: #047857; }
    .card.red { background: #fef2f2; border-color: #fecaca; }
    .card.red strong { color: #b91c1c; }

    .chart {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 110px;
        padding: 0 2px;
        border-bottom: 1px solid #ddd;
    }

    .bar-col {
        flex: 1;
        min-width: 0;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
    }

    .bar-wrap {
        flex: 1;
        display: flex;
        align-items: flex-end;
    }

    .bar {
        width: 100%;
        border-radius: 2px 2px 0 0;
    }

    .bar-label {
        margin-top: 3px;
        overflow: hidden;
        text-align: center;
        white-space: nowrap;
        color: #888;
        font-size: 7px;
    }

    .empty-box {
        padding: 20px;
        border: 1px dashed #ddd;
        text-align: center;
        color: #888;
    }

    .two-col {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        align-items: start;
    }

    table {
        width: 100%;
        border-collapse: collapse;
    }

    th {
        padding: 6px 7px;
        background: #842630;
        color: white;
        font-size: 8px;
        text-align: left;
    }

    td {
        padding: 5px 7px;
        border-bottom: 1px solid #eee;
        vertical-align: middle;
    }

    tbody tr:nth-child(even) td { background: #fafafa; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    thead { display: table-header-group; }

    .right { text-align: right; white-space: nowrap; }
    .center { text-align: center; }
    .empty { padding: 14px; text-align: center; color: #888; }

    .note {
        margin-top: 6px;
        color: #888;
        font-size: 8px;
    }

    .footer {
        margin-top: 22px;
        padding-top: 9px;
        border-top: 1px solid #ddd;
        display: flex;
        justify-content: space-between;
        color: #888;
        font-size: 8px;
    }
</style>
</head>
<body>

<div class="header">
    <div>
        <div class="brand">RALING</div>
        <div class="brand-sub">RAMEN KELILING</div>
    </div>
    <div class="doc-title">
        <h1>LAPORAN KEUANGAN</h1>
        <p>Laporan penjualan dan pengeluaran</p>
    </div>
</div>

<div class="meta">
    <div>
        <small>Periode laporan</small>
        <strong>${escapeHtml(periodText)}</strong>
    </div>
    <div>
        <small>Status pendapatan</small>
        <strong>Transaksi lunas</strong>
    </div>
</div>

<div class="section">
    <div class="section-title">Ringkasan keuangan</div>
    <div class="summary">
        <div class="card primary">
            <small>Total pendapatan</small>
            <strong>${escapeHtml(rupiah(summary?.total_revenue))}</strong>
        </div>
        <div class="card red">
            <small>Total pengeluaran</small>
            <strong>${escapeHtml(rupiah(summary?.total_expenses))}</strong>
        </div>
        <div class="card green">
            <small>Laba bersih</small>
            <strong>${escapeHtml(rupiah(summary?.net_profit))}</strong>
        </div>
    </div>
</div>

<div class="section">
    <div class="section-title">Ringkasan transaksi</div>
    <div class="summary">
        <div class="card">
            <small>Total transaksi lunas</small>
            <strong>${escapeHtml(formatNumber(summary?.total_transactions))}</strong>
        </div>
        <div class="card">
            <small>Rata-rata transaksi</small>
            <strong>${escapeHtml(rupiah(summary?.average_transaction))}</strong>
        </div>
        <div class="card">
            <small>Perhitungan</small>
            <strong>Pendapatan - Pengeluaran</strong>
        </div>
    </div>
</div>

<div class="section">
    <div class="section-title">Grafik penjualan harian</div>
    ${chart(dailySales, "#842630", "Belum ada penjualan pada periode ini.")}
</div>

<div class="section">
    <div class="section-title">Grafik pengeluaran harian</div>
    ${chart(dailyExpenses, "#D97706", "Belum ada pengeluaran pada periode ini.")}
</div>

<div class="section">
    <div class="section-title">Rincian penjualan harian</div>
    ${splitTable(
        soldDays,
        ["Tanggal", "Penjualan"],
        [
            { render: (item) => item.label },
            { render: (item) => rupiah(item.total), cls: "right" },
        ],
    )}
</div>

<div class="section">
    <div class="section-title">Rincian pengeluaran harian</div>
    ${splitTable(
        expenseDays,
        ["Tanggal", "Pengeluaran"],
        [
            { render: (item) => item.label },
            { render: (item) => rupiah(item.total), cls: "right" },
        ],
    )}
</div>

<div class="section">
    <div class="section-title">Penjualan bulanan</div>
    ${table(["Bulan", "Total penjualan"], monthlySales, [
        { render: (item) => item.label },
        { render: (item) => rupiah(item.total), cls: "right" },
    ])}
</div>

<div class="section">
    <div class="section-title">Pengeluaran bulanan</div>
    ${table(["Bulan", "Total pengeluaran"], monthlyExpenses, [
        { render: (item) => item.label },
        { render: (item) => rupiah(item.total), cls: "right" },
    ])}
</div>

<div class="section">
    <div class="section-title">5 produk terlaris</div>
    ${table(["No", "Nama produk", "Terjual", "Pendapatan"], topProducts, [
        { render: (_, index) => String(index + 1), cls: "center" },
        { render: (item) => item.name },
        { render: (item) => formatNumber(item.total_sold), cls: "right" },
        { render: (item) => rupiah(item.total_revenue), cls: "right" },
    ])}
</div>

<div class="section">
    <div class="section-title">Transaksi terbaru</div>
    ${table(
        ["Invoice", "Pelanggan", "Tanggal", "Pembayaran", "Total"],
        recentTransactions,
        [
            { render: (item) => item.invoice_number },
            { render: (item) => item.customer_name },
            { render: (item) => formatDateTime(item.created_at) },
            {
                render: (item) =>
                    paymentLabels[item.payment_method] ||
                    item.payment_method ||
                    "-",
            },
            { render: (item) => rupiah(item.total_price), cls: "right" },
        ],
    )}
</div>

<div class="section">
    <div class="section-title">Pengeluaran terbaru</div>
    ${table(
        ["Nomor", "Kategori", "Keterangan", "Tanggal", "Jumlah"],
        recentExpenses,
        [
            { render: (item) => item.expense_number },
            { render: (item) => item.category },
            { render: (item) => item.description },
            { render: (item) => formatDate(item.expense_date) },
            { render: (item) => rupiah(item.amount), cls: "right" },
        ],
    )}
</div>

<p class="note">
    * Pendapatan dihitung dari transaksi dengan status pembayaran lunas.
    Laba bersih dihitung dari total pendapatan dikurangi total pengeluaran.
</p>

<div class="footer">
    <span>RALING – Ramen Keliling</span>
    <span>Dicetak: ${escapeHtml(new Date().toLocaleString("id-ID"))}</span>
</div>

<script>
    window.onload = function () {
        window.focus();
        window.print();
    };
</script>
</body>
</html>`;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
        alert(
            "Pop-up diblokir browser. Izinkan pop-up untuk mencetak laporan.",
        );
        return;
    }

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
};

// =====================================================
// KOMPONEN UI
// =====================================================

const StatCard = ({ title, value, description, icon, iconBg }) => (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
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

const SectionHeader = ({
    icon,
    title,
    desc,
    tone = "bg-[#842630]/10 text-[#842630]",
    right,
}) => (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
            <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}
            >
                <Icon name={icon} size={20} />
            </div>
            <div>
                <h2 className="font-bold text-[#19191C]">{title}</h2>
                <p className="mt-0.5 text-xs text-gray-400">{desc}</p>
            </div>
        </div>
        {right}
    </div>
);

const EmptyState = ({ icon, title, desc, className = "h-52" }) => (
    <div
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-100 text-center ${className}`}
    >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-300">
            <Icon name={icon} size={24} />
        </div>
        <p className="mt-3 text-sm font-semibold text-gray-700">{title}</p>
        {desc && <p className="mt-1 text-xs text-gray-400">{desc}</p>}
    </div>
);

const ChartCard = ({
    title,
    subtitle,
    data = [],
    color = "#842630",
    emptyTitle = "Belum ada data",
    emptyDesc = "Data akan muncul setelah terdapat catatan.",
}) => {
    const maxValue = Math.max(
        ...data.map((item) => Number(item.total || 0)),
        1,
    );

    const total = data.reduce((sum, item) => sum + Number(item.total || 0), 0);

    const hasData = data.some((item) => Number(item.total || 0) > 0);

    return (
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
            <SectionHeader
                icon="chart"
                title={title}
                desc={subtitle}
                right={
                    <div className="rounded-xl bg-[#FAFAFA] px-4 py-2.5 sm:text-right">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                            Total
                        </p>
                        <p className="text-sm font-extrabold" style={{ color }}>
                            {formatRupiah(total)}
                        </p>
                    </div>
                }
            />

            {hasData ? (
                <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-gray-100 pb-2">
                    {data.map((item, index) => {
                        const value = Number(item.total || 0);
                        const height = Math.max(
                            (value / maxValue) * 100,
                            value > 0 ? 4 : 0,
                        );

                        return (
                            <div
                                key={item.date || item.month || index}
                                className="group flex h-full min-w-[30px] flex-1 flex-col items-center justify-end"
                            >
                                <div className="relative flex w-full flex-1 items-end justify-center">
                                    <div className="pointer-events-none absolute bottom-full z-10 mb-2 hidden whitespace-nowrap rounded-lg bg-[#19191C] px-3 py-2 text-xs text-white shadow-lg group-hover:block">
                                        <p className="font-semibold">
                                            {item.label}
                                        </p>
                                        <p>{formatRupiah(value)}</p>
                                    </div>

                                    <div
                                        className="w-full max-w-[42px] rounded-t-md transition-all duration-300"
                                        style={{
                                            height: `${height}%`,
                                            backgroundColor: color,
                                        }}
                                    />
                                </div>

                                <span className="mt-3 whitespace-nowrap text-[10px] font-medium text-gray-400">
                                    {item.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <EmptyState icon="chart" title={emptyTitle} desc={emptyDesc} />
            )}
        </section>
    );
};

// =====================================================
// HALAMAN LAPORAN
// =====================================================

export default function Index({
    filters,
    summary,
    dailySales = [],
    monthlySales = [],
    dailyExpenses = [],
    monthlyExpenses = [],
    topProducts = [],
    recentTransactions = [],
    recentExpenses = [],
}) {
    const filterStart = filters?.start_date || "";
    const filterEnd = filters?.end_date || "";

    const applyFilter = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        router.get(
            route("reports.index"),
            {
                start_date: formData.get("start_date"),
                end_date: formData.get("end_date"),
            },
            { preserveState: true, preserveScroll: true },
        );
    };

    const resetFilter = () => {
        router.get(
            route("reports.index"),
            {},
            { preserveState: false, preserveScroll: true },
        );
    };

    // =================================================
    // EXPORT CSV
    // =================================================

    const exportCSV = () => {
        const cell = (value) => {
            if (typeof value === "number" && Number.isFinite(value)) {
                return String(value);
            }

            let text = String(value ?? "");

            if (/^[=+\-@]/.test(text)) {
                text = `'${text}`;
            }

            return `"${text.replace(/"/g, '""')}"`;
        };

        const num = (value) => Number(value || 0);

        const periode =
            filterStart || filterEnd
                ? `${filterStart || "-"} s/d ${filterEnd || "-"}`
                : "Semua periode";

        const rows = [
            ["LAPORAN KEUANGAN RALING"],
            ["Periode", periode],
            [],
            ["RINGKASAN KEUANGAN"],
            ["Total Pendapatan (Rp)", num(summary?.total_revenue)],
            ["Total Pengeluaran (Rp)", num(summary?.total_expenses)],
            ["Laba Bersih (Rp)", num(summary?.net_profit)],
            ["Total Transaksi", num(summary?.total_transactions)],
            ["Rata-rata Transaksi (Rp)", num(summary?.average_transaction)],
            [],
            ["PENJUALAN HARIAN"],
            ["Tanggal", "Total Penjualan (Rp)"],
            ...dailySales.map((item) => [
                item.date || item.label,
                num(item.total),
            ]),
            [],
            ["PENGELUARAN HARIAN"],
            ["Tanggal", "Total Pengeluaran (Rp)"],
            ...dailyExpenses.map((item) => [
                item.date || item.label,
                num(item.total),
            ]),
            [],
            ["PENJUALAN BULANAN"],
            ["Bulan", "Total Penjualan (Rp)"],
            ...monthlySales.map((item) => [item.label, num(item.total)]),
            [],
            ["PENGELUARAN BULANAN"],
            ["Bulan", "Total Pengeluaran (Rp)"],
            ...monthlyExpenses.map((item) => [item.label, num(item.total)]),
            [],
            ["PRODUK TERLARIS"],
            ["No", "Nama Produk", "Jumlah Terjual", "Total Pendapatan (Rp)"],
            ...topProducts.map((product, index) => [
                index + 1,
                product.name,
                num(product.total_sold),
                num(product.total_revenue),
            ]),
            [],
            ["TRANSAKSI TERBARU"],
            [
                "Invoice",
                "Pelanggan",
                "Tanggal",
                "Metode Pembayaran",
                "Total (Rp)",
            ],
            ...recentTransactions.map((transaction) => [
                transaction.invoice_number,
                transaction.customer_name,
                formatDateTime(transaction.created_at),
                paymentLabels[transaction.payment_method] ||
                    transaction.payment_method ||
                    "-",
                num(transaction.total_price),
            ]),
            [],
            ["PENGELUARAN TERBARU"],
            [
                "Nomor Pengeluaran",
                "Kategori",
                "Keterangan",
                "Tanggal",
                "Metode Pembayaran",
                "Jumlah (Rp)",
            ],
            ...recentExpenses.map((expense) => [
                expense.expense_number,
                expense.category,
                expense.description,
                formatDate(expense.expense_date),
                paymentLabels[expense.payment_method] ||
                    expense.payment_method ||
                    "-",
                num(expense.amount),
            ]),
        ];

        const csvContent =
            "sep=;\n" + rows.map((row) => row.map(cell).join(";")).join("\r\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `laporan-keuangan-${filterStart || "semua"}-${filterEnd || "periode"}.csv`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    const totalProductsSold = useMemo(
        () =>
            topProducts.reduce(
                (total, product) => total + Number(product.total_sold || 0),
                0,
            ),
        [topProducts],
    );

    return (
        <AdminLayout
            title="Laporan Keuangan"
            subtitle="Pantau pendapatan, pengeluaran, dan laba bersih RALING"
        >
            <Head title="Laporan Keuangan" />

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
                            Laporan Keuangan
                        </span>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() =>
                                printReport({
                                    filters,
                                    summary,
                                    dailySales,
                                    monthlySales,
                                    dailyExpenses,
                                    monthlyExpenses,
                                    topProducts,
                                    recentTransactions,
                                    recentExpenses,
                                })
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                            <Icon name="receipt" size={16} />
                            Cetak PDF
                        </button>

                        <button
                            type="button"
                            onClick={exportCSV}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#842630] px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#842630]/20 transition hover:bg-[#6d1e27]"
                        >
                            <Icon name="download" size={16} />
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* RINGKASAN KEUANGAN */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard
                        title="Total Pendapatan"
                        value={formatRupiah(summary?.total_revenue)}
                        description="Pendapatan dari transaksi lunas"
                        icon="wallet"
                        iconBg="bg-emerald-50 text-emerald-600"
                    />

                    <StatCard
                        title="Total Pengeluaran"
                        value={formatRupiah(summary?.total_expenses)}
                        description="Seluruh biaya pada periode terpilih"
                        icon="receipt"
                        iconBg="bg-red-50 text-red-600"
                    />

                    <StatCard
                        title="Laba Bersih"
                        value={formatRupiah(summary?.net_profit)}
                        description="Pendapatan dikurangi pengeluaran"
                        icon="money"
                        iconBg="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Total Transaksi"
                        value={formatNumber(summary?.total_transactions)}
                        description="Jumlah transaksi yang sudah dibayar"
                        icon="receipt"
                        iconBg="bg-blue-50 text-blue-600"
                    />

                    <StatCard
                        title="Rata-rata Transaksi"
                        value={formatRupiah(summary?.average_transaction)}
                        description="Rata-rata nilai setiap transaksi"
                        icon="chart"
                        iconBg="bg-amber-50 text-amber-600"
                    />
                </div>

                {/* FILTER PERIODE */}
                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
                    <SectionHeader
                        icon="filter"
                        title="Filter Periode Laporan"
                        desc={
                            filterStart || filterEnd
                                ? `Periode aktif: ${formatDate(filterStart)} – ${formatDate(filterEnd)}`
                                : "Pilih rentang tanggal untuk melihat laporan."
                        }
                    />

                    <form
                        onSubmit={applyFilter}
                        className="flex flex-col gap-4 lg:flex-row lg:items-end"
                    >
                        {[
                            {
                                label: "Tanggal Mulai",
                                name: "start_date",
                                value: filterStart,
                                max: filterEnd,
                            },
                            {
                                label: "Tanggal Akhir",
                                name: "end_date",
                                value: filterEnd,
                                min: filterStart,
                            },
                        ].map((field) => (
                            <div key={field.name} className="flex-1">
                                <label className="mb-2 block text-sm font-semibold text-gray-700">
                                    {field.label}
                                </label>

                                <div className="relative">
                                    <Icon
                                        name="calendar"
                                        size={16}
                                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        type="date"
                                        name={field.name}
                                        defaultValue={field.value}
                                        max={field.max || undefined}
                                        min={field.min || undefined}
                                        className={inputClass}
                                    />
                                </div>
                            </div>
                        ))}

                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#842630] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6d1e27] lg:flex-none"
                            >
                                <Icon name="filter" size={16} />
                                Terapkan
                            </button>

                            <button
                                type="button"
                                onClick={resetFilter}
                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                            >
                                <Icon name="refresh" size={16} />
                                Reset
                            </button>
                        </div>
                    </form>
                </section>

                {/* GRAFIK PENJUALAN DAN PENGELUARAN */}
                <ChartCard
                    title="Grafik Penjualan Harian"
                    subtitle="Perkembangan pendapatan berdasarkan tanggal."
                    data={dailySales}
                    color="#842630"
                    emptyTitle="Belum ada data penjualan"
                    emptyDesc="Data muncul setelah transaksi dibayar."
                />

                <ChartCard
                    title="Grafik Pengeluaran Harian"
                    subtitle="Perkembangan biaya berdasarkan tanggal."
                    data={dailyExpenses}
                    color="#D97706"
                    emptyTitle="Belum ada data pengeluaran"
                    emptyDesc="Data muncul setelah pengeluaran dicatat."
                />

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                    <ChartCard
                        title="Penjualan Bulanan"
                        subtitle="Perbandingan pendapatan selama 6 bulan terakhir."
                        data={monthlySales}
                        color="#842630"
                        emptyTitle="Belum ada penjualan bulanan"
                    />

                    <ChartCard
                        title="Pengeluaran Bulanan"
                        subtitle="Perbandingan pengeluaran selama 6 bulan terakhir."
                        data={monthlyExpenses}
                        color="#D97706"
                        emptyTitle="Belum ada pengeluaran bulanan"
                    />
                </div>

                {/* PRODUK TERLARIS */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
                    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6 xl:col-span-3">
                        <SectionHeader
                            icon="package"
                            title="Produk Terlaris"
                            desc="5 produk dengan jumlah penjualan tertinggi."
                        />

                        {topProducts.length > 0 ? (
                            <div className="space-y-5">
                                {topProducts.map((product, index) => {
                                    const percentage =
                                        totalProductsSold > 0
                                            ? (Number(product.total_sold) /
                                                  totalProductsSold) *
                                              100
                                            : 0;

                                    return (
                                        <div key={product.id}>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div
                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                                                            index === 0
                                                                ? "bg-[#842630] text-white"
                                                                : "bg-gray-100 text-gray-500"
                                                        }`}
                                                    >
                                                        {String(
                                                            index + 1,
                                                        ).padStart(2, "0")}
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-bold text-[#19191C]">
                                                            {product.name}
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-gray-400">
                                                            {formatRupiah(
                                                                product.total_revenue,
                                                            )}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="shrink-0 text-sm font-bold text-[#842630]">
                                                    {formatNumber(
                                                        product.total_sold,
                                                    )}{" "}
                                                    <span className="text-xs font-normal text-gray-400">
                                                        terjual
                                                    </span>
                                                </span>
                                            </div>

                                            <div className="ml-12 h-2 overflow-hidden rounded-full bg-gray-100">
                                                <div
                                                    className="h-full rounded-full bg-[#842630] transition-all"
                                                    style={{
                                                        width: `${percentage}%`,
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <EmptyState
                                icon="package"
                                title="Belum ada data produk terjual"
                                className="h-48"
                            />
                        )}
                    </section>

                    <section className="flex flex-col justify-between rounded-2xl bg-[#842630] p-6 text-white shadow-sm xl:col-span-2">
                        <div>
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                                <Icon name="chart" size={22} />
                            </div>

                            <p className="mt-6 text-sm text-white/70">
                                Total Produk Terjual
                            </p>

                            <h2 className="mt-2 text-4xl font-extrabold tracking-tight">
                                {formatNumber(totalProductsSold)}
                            </h2>

                            <p className="mt-2 text-xs text-white/60">
                                Akumulasi jumlah produk dari 5 produk terlaris.
                            </p>
                        </div>

                        <div className="mt-8 border-t border-white/20 pt-5">
                            <p className="text-xs text-white/60">
                                Produk dengan penjualan tertinggi
                            </p>

                            <h3 className="mt-2 text-lg font-bold">
                                {topProducts[0]?.name || "Belum tersedia"}
                            </h3>

                            {topProducts[0] && (
                                <p className="mt-1 text-sm text-white/70">
                                    {formatNumber(topProducts[0].total_sold)}{" "}
                                    produk terjual
                                </p>
                            )}
                        </div>
                    </section>
                </div>

                {/* TRANSAKSI TERBARU */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="p-5 pb-0 md:p-6 md:pb-0">
                        <SectionHeader
                            icon="receipt"
                            tone="bg-blue-50 text-blue-600"
                            title="Transaksi Terbaru"
                            desc="10 transaksi terakhir yang sudah dibayar."
                            right={
                                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                    Pembayaran Lunas
                                </span>
                            }
                        />
                    </div>

                    {recentTransactions.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[750px] text-left">
                                    <thead className="bg-[#FAFAFA]">
                                        <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                            <th className="px-6 py-3.5">
                                                Invoice
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Pelanggan
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Pembayaran
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Total
                                            </th>
                                            <th className="px-6 py-3.5 text-center">
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {recentTransactions.map(
                                            (transaction) => (
                                                <tr
                                                    key={transaction.id}
                                                    className="transition hover:bg-gray-50/60"
                                                >
                                                    <td className="px-6 py-4">
                                                        <Link
                                                            href={route(
                                                                "transactions.show",
                                                                transaction.id,
                                                            )}
                                                            className="text-sm font-bold text-[#842630] hover:underline"
                                                        >
                                                            {
                                                                transaction.invoice_number
                                                            }
                                                        </Link>
                                                    </td>

                                                    <td className="px-6 py-4 text-sm font-medium text-gray-700">
                                                        {
                                                            transaction.customer_name
                                                        }
                                                    </td>

                                                    <td className="px-6 py-4 text-xs text-gray-500">
                                                        {formatDateTime(
                                                            transaction.created_at,
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4 text-sm text-gray-600">
                                                        {paymentLabels[
                                                            transaction
                                                                .payment_method
                                                        ] ||
                                                            transaction.payment_method ||
                                                            "-"}
                                                    </td>

                                                    <td className="px-6 py-4 text-right text-sm font-bold text-[#19191C]">
                                                        {formatRupiah(
                                                            transaction.total_price,
                                                        )}
                                                    </td>

                                                    <td className="px-6 py-4 text-center">
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                            Lunas
                                                        </span>
                                                    </td>
                                                </tr>
                                            ),
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t border-gray-100 px-6 py-4">
                                <p className="text-xs text-gray-400">
                                    Menampilkan {recentTransactions.length}{" "}
                                    transaksi terbaru.
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="px-5 pb-6 md:px-6">
                            <EmptyState
                                icon="receipt"
                                title="Belum ada transaksi"
                                desc="Tidak ditemukan transaksi lunas pada periode ini."
                                className="h-48"
                            />
                        </div>
                    )}
                </section>

                {/* PENGELUARAN TERBARU */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="p-5 pb-0 md:p-6 md:pb-0">
                        <SectionHeader
                            icon="wallet"
                            tone="bg-amber-50 text-amber-600"
                            title="Pengeluaran Terbaru"
                            desc="10 catatan pengeluaran pada periode laporan."
                            right={
                                <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                                    Pengeluaran
                                </span>
                            }
                        />
                    </div>

                    {recentExpenses.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-[#FAFAFA]">
                                        <tr className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                            <th className="px-6 py-3.5">
                                                Nomor
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Kategori
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Keterangan
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Tanggal
                                            </th>
                                            <th className="px-6 py-3.5">
                                                Pembayaran
                                            </th>
                                            <th className="px-6 py-3.5 text-right">
                                                Jumlah
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                        {recentExpenses.map((expense) => (
                                            <tr
                                                key={expense.id}
                                                className="transition hover:bg-gray-50/60"
                                            >
                                                <td className="px-6 py-4 text-sm font-bold text-[#842630]">
                                                    {expense.expense_number}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                                        {expense.category}
                                                    </span>
                                                </td>

                                                <td className="max-w-[220px] truncate px-6 py-4 text-sm text-gray-700">
                                                    {expense.description}
                                                </td>

                                                <td className="px-6 py-4 text-xs text-gray-500">
                                                    {formatDate(
                                                        expense.expense_date,
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-600">
                                                    {paymentLabels[
                                                        expense.payment_method
                                                    ] ||
                                                        expense.payment_method ||
                                                        "-"}
                                                </td>

                                                <td className="px-6 py-4 text-right text-sm font-bold text-red-600">
                                                    {formatRupiah(
                                                        expense.amount,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-t border-gray-100 px-6 py-4">
                                <p className="text-xs text-gray-400">
                                    Menampilkan {recentExpenses.length}{" "}
                                    pengeluaran terbaru.
                                </p>
                            </div>
                        </>
                    ) : (
                        <div className="px-5 pb-6 md:px-6">
                            <EmptyState
                                icon="wallet"
                                title="Belum ada pengeluaran"
                                desc="Tidak ditemukan pengeluaran pada periode ini."
                                className="h-48"
                            />
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}
