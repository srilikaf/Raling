import React, { useMemo } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AdminLayout from "@/Layouts/AdminLayout";

const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#842630] focus:ring-2 focus:ring-[#842630]/10";

const paymentLabels = {
    cash: "Tunai",
    transfer: "Transfer Bank",
    qris: "QRIS",
};

const Icon = ({ name, size = 20, className = "" }) => {
    const icons = {
        wallet: (
            <>
                <rect x="2" y="5" width="20" height="15" rx="2" />
                <path d="M2 9h20M16 14h.01" />
                <path d="M6 5V3h13" />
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
// PRINT PDF FUNCTION
// =====================================================

const printReport = ({
    filters,
    summary,
    dailySales,
    monthlySales,
    topProducts,
    recentTransactions,
}) => {
    const rupiah = formatRupiah;
    const methodLabel = (value) => paymentLabels[value] || value || "-";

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

    // columns: [{ render: (item, index) => string, cls: "right" | "center" | "" }]
    const table = (headers, items, columns) => `
        <table>
            <thead>
                <tr>
                    ${headers
                        .map(
                            (h, i) =>
                                `<th class="${columns[i].cls || ""}">${escapeHtml(h)}</th>`,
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
                                (c) =>
                                    `<td class="${c.cls || ""}">${escapeHtml(c.render(item, index))}</td>`,
                            )
                            .join("")}
                    </tr>`,
                              )
                              .join("")
                        : `<tr><td colspan="${headers.length}" class="empty">Tidak ada data.</td></tr>`
                }
            </tbody>
        </table>`;

    // ---------- grafik batang harian (CSS murni, aman untuk cetak) ----------
    const maxDaily = Math.max(
        ...dailySales.map((d) => Number(d.total || 0)),
        1,
    );
    const dense = dailySales.length > 16;

    const chart = dailySales.some((d) => Number(d.total) > 0)
        ? `
        <div class="chart">
            ${dailySales
                .map((d) => {
                    const value = Number(d.total || 0);
                    const h =
                        value > 0 ? Math.max((value / maxDaily) * 100, 3) : 1;
                    const label = dense
                        ? String(d.label || "").split(" ")[0]
                        : d.label;

                    return `
                <div class="bar-col">
                    <div class="bar-wrap"><div class="bar ${value > 0 ? "" : "zero"}" style="height:${h}%"></div></div>
                    <div class="bar-label">${escapeHtml(label)}</div>
                </div>`;
                })
                .join("")}
        </div>`
        : `<div class="empty-box">Belum ada penjualan pada periode ini.</div>`;

    // ---------- tabel harian: hanya hari yang ada penjualan ----------
    const soldDays = dailySales.filter((d) => Number(d.total) > 0);
    const emptyDays = dailySales.length - soldDays.length;

    const dailyColumns = [
        { render: (i) => i.label },
        { render: (i) => rupiah(i.total), cls: "right" },
    ];

    const half = Math.ceil(soldDays.length / 2);

    const dailyTables =
        soldDays.length > 6
            ? `<div class="two-col">
                    ${table(["Tanggal", "Penjualan"], soldDays.slice(0, half), dailyColumns)}
                    ${table(["Tanggal", "Penjualan"], soldDays.slice(half), dailyColumns)}
               </div>`
            : table(["Tanggal", "Penjualan"], soldDays, dailyColumns);

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Laporan Penjualan RALING</title>
<style>
    /* margin halaman 0 => tidak ada header/footer browser (URL, tanggal);
       jarak tepi dibuat sendiri lewat tabel pembungkus di bawah */
    @page { size: A4; margin: 0; }

    * { box-sizing: border-box; }

    html, body {
        margin: 0;
        padding: 0;
        background: #fff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    body {
        font-family: "Segoe UI", Arial, Helvetica, sans-serif;
        color: #19191C;
        font-size: 10.5px;
        line-height: 1.45;
    }

    /* pembungkus: thead/tfoot kosong diulang di tiap halaman = margin atas/bawah */
    table.page { width: 100%; border-collapse: collapse; }
    table.page > thead > tr > td,
    table.page > tfoot > tr > td { height: 14mm; padding: 0; border: 0; background: none; }
    table.page > tbody > tr > td.content { padding: 0 14mm; border: 0; background: none; }
    table.page > tbody > tr { break-inside: auto; }

    /* ---------- kop ---------- */
    .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        padding-bottom: 12px;
        border-bottom: 3px solid #842630;
    }
    .brand { color: #842630; font-size: 26px; font-weight: 800; letter-spacing: 3px; line-height: 1; }
    .brand-sub { color: #8a8a8a; font-size: 9px; letter-spacing: 3.5px; margin-top: 5px; }
    .doc-title { text-align: right; }
    .doc-title h1 { margin: 0; font-size: 16px; letter-spacing: 1.5px; }
    .doc-title p { margin: 3px 0 0; color: #8a8a8a; font-size: 9.5px; }

    .meta {
        display: flex;
        gap: 10px;
        margin: 14px 0 4px;
    }
    .meta div {
        flex: 1;
        background: #FAFAFA;
        border: 1px solid #eee;
        border-left: 3px solid #842630;
        border-radius: 4px;
        padding: 8px 11px;
    }
    .meta small { display: block; color: #8a8a8a; font-size: 8.5px; letter-spacing: 1px; text-transform: uppercase; }
    .meta strong { font-size: 11px; }

    /* ---------- seksi ---------- */
    .section { margin-top: 18px; break-inside: avoid; page-break-inside: avoid; }
    .section.flow { break-inside: auto; page-break-inside: auto; }

    .section-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 10.5px;
        font-weight: 800;
        letter-spacing: 1.2px;
        text-transform: uppercase;
        color: #842630;
        margin: 0 0 8px;
    }
    .section-title::before {
        content: "";
        width: 3px;
        height: 12px;
        background: #842630;
        border-radius: 2px;
    }
    .section-note { color: #8a8a8a; font-size: 9px; margin: 6px 0 0; }

    /* ---------- ringkasan ---------- */
    .summary { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
    .card { border: 1px solid #e8e8e8; border-radius: 8px; padding: 11px 13px; }
    .card small { display: block; color: #8a8a8a; font-size: 9px; margin-bottom: 5px; }
    .card strong { font-size: 15px; font-weight: 800; }
    .card.primary { background: #842630; border-color: #842630; color: #fff; }
    .card.primary small { color: rgba(255,255,255,.75); }

    /* ---------- grafik ---------- */
    .chart {
        display: flex;
        align-items: flex-end;
        gap: 3px;
        height: 118px;
        padding: 0 2px;
        border-bottom: 1px solid #e5e5e5;
    }
    .bar-col { flex: 1; min-width: 0; height: 100%; display: flex; flex-direction: column; justify-content: flex-end; }
    .bar-wrap { flex: 1; display: flex; align-items: flex-end; }
    .bar { width: 100%; background: #842630; border-radius: 2px 2px 0 0; }
    .bar.zero { background: #e5e5e5; }
    .bar-label { text-align: center; font-size: 7px; color: #8a8a8a; margin-top: 3px; white-space: nowrap; overflow: hidden; }
    .empty-box { border: 1px dashed #d8d8d8; border-radius: 8px; padding: 22px; text-align: center; color: #8a8a8a; }

    /* ---------- tabel ---------- */
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }

    table.data { }
    table { width: 100%; border-collapse: collapse; }
    table:not(.page) th {
        background: #842630;
        color: #fff;
        font-size: 8.5px;
        font-weight: 700;
        letter-spacing: .8px;
        text-transform: uppercase;
        text-align: left;
        padding: 6px 8px;
    }
    table:not(.page) td {
        padding: 5.5px 8px;
        border-bottom: 1px solid #ececec;
        vertical-align: middle;
    }
    table:not(.page) tbody tr:nth-child(even) td { background: #FAFAFA; }
    table:not(.page) tr { break-inside: avoid; page-break-inside: avoid; }
    table:not(.page) thead { display: table-header-group; }

    .right { text-align: right !important; white-space: nowrap; }
    .center { text-align: center !important; }
    .empty { text-align: center !important; color: #8a8a8a; padding: 14px !important; }

    .footer {
        margin-top: 22px;
        padding-top: 9px;
        border-top: 1px solid #e5e5e5;
        display: flex;
        justify-content: space-between;
        color: #8a8a8a;
        font-size: 8.5px;
    }
</style>
</head>
<body>
<table class="page">
<thead><tr><td></td></tr></thead>
<tfoot><tr><td></td></tr></tfoot>
<tbody><tr><td class="content">

    <div class="header">
        <div>
            <div class="brand">RALING</div>
            <div class="brand-sub">RAMEN KELILING</div>
        </div>
        <div class="doc-title">
            <h1>LAPORAN PENJUALAN</h1>
            <p>Dokumen laporan bisnis</p>
        </div>
    </div>

    <div class="meta">
        <div><small>Periode laporan</small><strong>${escapeHtml(periodText)}</strong></div>
        <div><small>Status transaksi</small><strong>Pembayaran lunas</strong></div>
    </div>

    <div class="section">
        <div class="section-title">Ringkasan penjualan</div>
        <div class="summary">
            <div class="card primary"><small>Total pendapatan</small><strong>${escapeHtml(rupiah(summary?.total_revenue))}</strong></div>
            <div class="card"><small>Total transaksi</small><strong>${escapeHtml(formatNumber(summary?.total_transactions))}</strong></div>
            <div class="card"><small>Rata-rata transaksi</small><strong>${escapeHtml(rupiah(summary?.average_transaction))}</strong></div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Grafik penjualan harian</div>
        ${chart}
    </div>

    <div class="section">
        <div class="section-title">Rincian penjualan harian</div>
        ${dailyTables}
        ${
            emptyDays > 0
                ? `<p class="section-note">* ${emptyDays} hari lain pada periode ini tidak ada penjualan.</p>`
                : ""
        }
    </div>

    <div class="section">
        <div class="section-title">Penjualan bulanan</div>
        ${table(["Bulan", "Total penjualan"], monthlySales, [
            { render: (i) => i.label },
            { render: (i) => rupiah(i.total), cls: "right" },
        ])}
    </div>

    <div class="section">
        <div class="section-title">5 produk terlaris</div>
        ${table(["No", "Nama produk", "Terjual", "Pendapatan"], topProducts, [
            { render: (_, i) => String(i + 1), cls: "center" },
            { render: (i) => i.name },
            { render: (i) => formatNumber(i.total_sold), cls: "right" },
            { render: (i) => rupiah(i.total_revenue), cls: "right" },
        ])}
    </div>

    <div class="section">
        <div class="section-title">10 transaksi terbaru</div>
        ${table(
            ["Invoice", "Pelanggan", "Tanggal", "Pembayaran", "Total"],
            recentTransactions,
            [
                { render: (i) => i.invoice_number },
                { render: (i) => i.customer_name },
                { render: (i) => formatDateTime(i.created_at) },
                { render: (i) => methodLabel(i.payment_method) },
                { render: (i) => rupiah(i.total_price), cls: "right" },
            ],
        )}
        <p class="section-note">* Laporan ini hanya mencakup transaksi dengan status pembayaran lunas.</p>
    </div>

    <div class="footer">
        <span>RALING – Ramen Keliling</span>
        <span>Dicetak: ${escapeHtml(new Date().toLocaleString("id-ID"))}</span>
    </div>

</td></tr></tbody>
</table>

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

const ChartCard = ({ title, subtitle, data = [] }) => {
    const maxValue = Math.max(...data.map((item) => Number(item.total)), 1);
    const total = data.reduce((sum, item) => sum + Number(item.total || 0), 0);
    const hasData = data.some((item) => Number(item.total) > 0);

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
                        <p className="text-sm font-extrabold text-[#842630]">
                            {formatRupiah(total)}
                        </p>
                    </div>
                }
            />

            {hasData ? (
                <div className="flex h-56 items-end gap-2 overflow-x-auto border-b border-gray-100 pb-2">
                    {data.map((item, index) => {
                        const height = Math.max(
                            (Number(item.total) / maxValue) * 100,
                            item.total > 0 ? 4 : 0,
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
                                        <p>{formatRupiah(item.total)}</p>
                                    </div>

                                    <div
                                        className="w-full max-w-[42px] rounded-t-md bg-[#842630] transition-all duration-300 group-hover:bg-[#6d1e27]"
                                        style={{ height: `${height}%` }}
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
                <EmptyState
                    icon="chart"
                    title="Belum ada data penjualan"
                    desc="Data akan muncul setelah transaksi dibayar."
                />
            )}
        </section>
    );
};

export default function Index({
    filters,
    summary,
    dailySales = [],
    monthlySales = [],
    topProducts = [],
    recentTransactions = [],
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

    const exportCSV = () => {
        // Angka ditulis polos agar dibaca Excel sebagai angka; teks diberi kutip
        // dan diamankan dari karakter formula (= + - @).
        const cell = (value) => {
            if (typeof value === "number" && Number.isFinite(value)) {
                return String(value);
            }

            let text = String(value ?? "");

            if (/^[=+\-@]/.test(text)) text = `'${text}`;

            return `"${text.replace(/"/g, '""')}"`;
        };

        const num = (value) => Number(value || 0);

        const periode =
            filterStart || filterEnd
                ? `${filterStart || "-"} s/d ${filterEnd || "-"}`
                : "Semua periode";

        const rows = [
            ["LAPORAN PENJUALAN RALING"],
            ["Periode", periode],
            [],
            ["RINGKASAN"],
            ["Total Pendapatan (Rp)", num(summary?.total_revenue)],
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
        ];

        // Titik koma + "sep=;" agar Excel (regional Indonesia maupun lainnya)
        // memisahkan kolom dengan benar.
        const csvContent =
            "sep=;\n" + rows.map((row) => row.map(cell).join(";")).join("\r\n");

        const blob = new Blob(["\uFEFF" + csvContent], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `laporan-penjualan-${filterStart || "semua"}-${filterEnd || "periode"}.csv`;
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
            title="Laporan Penjualan"
            subtitle="Pantau performa penjualan dan perkembangan bisnis RALING"
        >
            <Head title="Laporan Penjualan" />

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
                            Laporan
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
                                    topProducts,
                                    recentTransactions,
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

                {/* Ringkasan */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <StatCard
                        title="Total Pendapatan"
                        value={formatRupiah(summary?.total_revenue)}
                        description="Pendapatan dari transaksi lunas"
                        icon="wallet"
                        iconBg="bg-emerald-50 text-emerald-600"
                    />
                    <StatCard
                        title="Total Transaksi"
                        value={formatNumber(summary?.total_transactions)}
                        description="Jumlah transaksi yang berhasil dibayar"
                        icon="receipt"
                        iconBg="bg-blue-50 text-blue-600"
                    />
                    <StatCard
                        title="Rata-rata Transaksi"
                        value={formatRupiah(summary?.average_transaction)}
                        description="Rata-rata nilai setiap transaksi"
                        icon="money"
                        iconBg="bg-amber-50 text-amber-600"
                    />
                </div>

                {/* Filter */}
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

                {/* Grafik */}
                <ChartCard
                    title="Grafik Penjualan Harian"
                    subtitle="Perkembangan pendapatan berdasarkan tanggal yang dipilih."
                    data={dailySales}
                />

                <ChartCard
                    title="Grafik Penjualan Bulanan"
                    subtitle="Perbandingan pendapatan selama 6 bulan terakhir."
                    data={monthlySales}
                />

                {/* Produk terlaris */}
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

                    {/* Ringkasan produk */}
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

                {/* Transaksi terbaru */}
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
            </div>
        </AdminLayout>
    );
}
