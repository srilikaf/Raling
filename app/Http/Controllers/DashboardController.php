<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\Transaction;
use App\Models\Customer;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $today = Carbon::today();
        $startOfMonth = Carbon::now()->startOfMonth();
        $endOfMonth = Carbon::now()->endOfMonth();

        // Transaksi lunas dan tidak dibatalkan
        $paidTransactions = Transaction::query()
            ->where('payment_status', 'paid')
            ->where('order_status', '!=', 'cancelled');

        // Omzet hari ini
        $revenueToday = (clone $paidTransactions)
            ->whereDate('created_at', $today)
            ->sum('total_price');

        // Omzet bulan ini
        $revenueThisMonth = (clone $paidTransactions)
            ->whereBetween('created_at', [
                $startOfMonth,
                $endOfMonth,
            ])
            ->sum('total_price');

        // Jumlah transaksi hari ini
        $transactionsToday = Transaction::whereDate(
            'created_at',
            $today
        )->count();

        // Seluruh transaksi
        $totalTransactions = Transaction::count();

        // Jumlah seluruh transaksi bulan ini
        $transactionsThisMonth = Transaction::whereBetween(
            'created_at',
            [$startOfMonth, $endOfMonth]
        )->count();

        // Transaksi lunas bulan ini
        $paidTransactionsThisMonth = (clone $paidTransactions)
            ->whereBetween('created_at', [
                $startOfMonth,
                $endOfMonth,
            ])
            ->count();

        // Rata-rata nilai transaksi lunas bulan ini
        $averageTransactionThisMonth = $paidTransactionsThisMonth > 0
            ? $revenueThisMonth / $paidTransactionsThisMonth
            : 0;

        // Pesanan belum selesai
        $unfinishedOrders = Transaction::whereIn(
            'order_status',
            ['pending', 'processing']
        )->count();

        // Statistik pelanggan
        $totalCustomers = Customer::count();

        $newCustomersThisMonth = Customer::whereBetween(
            'created_at',
            [$startOfMonth, $endOfMonth]
        )->count();

        // Grafik penjualan 7 hari terakhir
        $salesLast7Days = [];

        $period = CarbonPeriod::create(
            Carbon::today()->subDays(6),
            Carbon::today()
        );

        foreach ($period as $date) {
            $sales = (clone $paidTransactions)
                ->whereDate('created_at', $date)
                ->sum('total_price');

            $salesLast7Days[] = [
                'date' => $date->format('Y-m-d'),
                'label' => $date->translatedFormat('d M'),
                'total' => (float) $sales,
            ];
        }

        // Grafik penjualan 12 bulan terakhir
        $salesLast12Months = [];

        $startOfYearPeriod = Carbon::now()
            ->startOfMonth()
            ->subMonths(11);

        for ($i = 0; $i < 12; $i++) {
            $month = $startOfYearPeriod->copy()->addMonths($i);

            $startDate = $month->copy()->startOfMonth();
            $endDate = $month->copy()->endOfMonth();

            $monthlyRevenue = (clone $paidTransactions)
                ->whereBetween('created_at', [
                    $startDate,
                    $endDate,
                ])
                ->sum('total_price');

            $monthlyTransactions = (clone $paidTransactions)
                ->whereBetween('created_at', [
                    $startDate,
                    $endDate,
                ])
                ->count();

            $salesLast12Months[] = [
                'month' => $month->format('Y-m'),
                'label' => $month->translatedFormat('M Y'),
                'revenue' => (float) $monthlyRevenue,
                'transactions' => $monthlyTransactions,
            ];
        }

        // Produk terlaris
        $topProducts = DB::table('transaction_details')
            ->join(
                'transactions',
                'transaction_details.transaction_id',
                '=',
                'transactions.id'
            )
            ->join(
                'products',
                'transaction_details.product_id',
                '=',
                'products.id'
            )
            ->where('transactions.payment_status', 'paid')
            ->where('transactions.order_status', '!=', 'cancelled')
            ->select(
                'products.id',
                'products.name',
                DB::raw(
                    'SUM(transaction_details.quantity) as total_sold'
                )
            )
            ->groupBy('products.id', 'products.name')
            ->orderByDesc('total_sold')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'stats' => [
                // Inventaris
                'totalCategories' => Category::count(),
                'totalProducts' => Product::count(),
                'totalStock' => Product::sum('stock'),
                'availableProducts' => Product::where(
                    'is_available',
                    true
                )->count(),

                // Penjualan
                'revenueToday' => (float) $revenueToday,
                'revenueThisMonth' => (float) $revenueThisMonth,
                'transactionsToday' => $transactionsToday,
                'totalTransactions' => $totalTransactions,
                'unfinishedOrders' => $unfinishedOrders,

                // Statistik bulanan
                'transactionsThisMonth' => $transactionsThisMonth,
                'paidTransactionsThisMonth' => $paidTransactionsThisMonth,
                'averageTransactionThisMonth' => (float) $averageTransactionThisMonth,

                // Pelanggan
                'totalCustomers' => $totalCustomers,
                'newCustomersThisMonth' => $newCustomersThisMonth,
            ],

            'latestProducts' => Product::with('category')
                ->latest()
                ->take(5)
                ->get(),

            'productsByCategory' => Category::withCount('products')
                ->orderBy('name')
                ->get(),

            'salesLast7Days' => $salesLast7Days,

            'salesLast12Months' => $salesLast12Months,

            'topProducts' => $topProducts,

            'latestTransactions' => Transaction::with([
                'details.product',
                'customer',
            ])
                ->latest()
                ->take(5)
                ->get(),
        ]);
    }
}
