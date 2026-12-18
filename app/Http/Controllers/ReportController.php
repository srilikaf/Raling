<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\Expense;
use Carbon\Carbon;
use Carbon\CarbonPeriod;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        // Filter tanggal
        $request->validate([
            'start_date' => ['nullable', 'date'],
            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:start_date',
            ],
        ]);

        $startDate = $request->start_date
            ? Carbon::parse($request->start_date)->startOfDay()
            : now()->startOfMonth();

        $endDate = $request->end_date
            ? Carbon::parse($request->end_date)->endOfDay()
            : now()->endOfDay();

        /*
        |--------------------------------------------------------------------------
        | 1. DATA TRANSAKSI LUNAS
        |--------------------------------------------------------------------------
        */

        $transactions = Transaction::query()
            ->where('payment_status', 'paid')
            ->whereBetween('created_at', [$startDate, $endDate]);

        $totalRevenue = (clone $transactions)->sum('total_price');

        $totalTransactions = (clone $transactions)->count();

        $averageTransaction = $totalTransactions > 0
            ? $totalRevenue / $totalTransactions
            : 0;

        /*
        |--------------------------------------------------------------------------
        | 2. TOTAL PENGELUARAN
        |--------------------------------------------------------------------------
        */

        $expenses = Expense::query()
            ->whereBetween('expense_date', [
                $startDate->toDateString(),
                $endDate->toDateString(),
            ]);

        $totalExpenses = (clone $expenses)->sum('amount');

        /*
        |--------------------------------------------------------------------------
        | 3. KEUNTUNGAN BERSIH
        |--------------------------------------------------------------------------
        */

        $netProfit = $totalRevenue - $totalExpenses;

        /*
        |--------------------------------------------------------------------------
        | 4. GRAFIK PENJUALAN HARIAN
        |--------------------------------------------------------------------------
        */

        $dailySalesQuery = (clone $transactions)
            ->selectRaw('DATE(created_at) as date')
            ->selectRaw('SUM(total_price) as total')
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $dailySales = [];

        $period = CarbonPeriod::create(
            $startDate->copy()->startOfDay(),
            $endDate->copy()->startOfDay()
        );

        foreach ($period as $date) {
            $formattedDate = $date->format('Y-m-d');

            $dailySales[] = [
                'date' => $formattedDate,
                'label' => $date->translatedFormat('d M'),
                'total' => (float) (
                    $dailySalesQuery[$formattedDate]->total ?? 0
                ),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 5. GRAFIK PENGELUARAN HARIAN
        |--------------------------------------------------------------------------
        */

        $dailyExpensesQuery = (clone $expenses)
            ->selectRaw('expense_date as date')
            ->selectRaw('SUM(amount) as total')
            ->groupBy('expense_date')
            ->orderBy('date')
            ->get()
            ->keyBy('date');

        $dailyExpenses = [];

        $expensePeriod = CarbonPeriod::create(
            $startDate->copy()->startOfDay(),
            $endDate->copy()->startOfDay()
        );

        foreach ($expensePeriod as $date) {
            $formattedDate = $date->format('Y-m-d');

            $dailyExpenses[] = [
                'date' => $formattedDate,
                'label' => $date->translatedFormat('d M'),
                'total' => (float) (
                    $dailyExpensesQuery[$formattedDate]->total ?? 0
                ),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 6. GRAFIK PENJUALAN BULANAN 6 BULAN TERAKHIR
        |--------------------------------------------------------------------------
        */

        $monthlyStart = now()->subMonths(5)->startOfMonth();
        $monthlyEnd = now()->endOfMonth();

        $monthlySalesQuery = Transaction::query()
            ->where('payment_status', 'paid')
            ->whereBetween('created_at', [
                $monthlyStart,
                $monthlyEnd,
            ])
            ->selectRaw('YEAR(created_at) as year')
            ->selectRaw('MONTH(created_at) as month')
            ->selectRaw('SUM(total_price) as total')
            ->groupBy(
                DB::raw('YEAR(created_at)'),
                DB::raw('MONTH(created_at)')
            )
            ->get()
            ->keyBy(function ($item) {
                return sprintf(
                    '%04d-%02d',
                    $item->year,
                    $item->month
                );
            });

        /*
        |--------------------------------------------------------------------------
        | 7. GRAFIK PENGELUARAN BULANAN
        |--------------------------------------------------------------------------
        */

        $monthlyExpensesQuery = Expense::query()
            ->whereBetween('expense_date', [
                $monthlyStart->toDateString(),
                $monthlyEnd->toDateString(),
            ])
            ->selectRaw('YEAR(expense_date) as year')
            ->selectRaw('MONTH(expense_date) as month')
            ->selectRaw('SUM(amount) as total')
            ->groupBy(
                DB::raw('YEAR(expense_date)'),
                DB::raw('MONTH(expense_date)')
            )
            ->get()
            ->keyBy(function ($item) {
                return sprintf(
                    '%04d-%02d',
                    $item->year,
                    $item->month
                );
            });

        $monthlySales = [];
        $monthlyExpenses = [];

        for ($i = 0; $i < 6; $i++) {
            $date = $monthlyStart->copy()->addMonths($i);
            $key = $date->format('Y-m');

            $monthlySales[] = [
                'month' => $key,
                'label' => $date->translatedFormat('M Y'),
                'total' => (float) (
                    $monthlySalesQuery[$key]->total ?? 0
                ),
            ];

            $monthlyExpenses[] = [
                'month' => $key,
                'label' => $date->translatedFormat('M Y'),
                'total' => (float) (
                    $monthlyExpensesQuery[$key]->total ?? 0
                ),
            ];
        }

        /*
        |--------------------------------------------------------------------------
        | 8. 5 PRODUK TERLARIS
        |--------------------------------------------------------------------------
        */

        $topProducts = TransactionDetail::query()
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
            ->whereBetween('transactions.created_at', [
                $startDate,
                $endDate,
            ])
            ->select(
                'products.id',
                'products.name'
            )
            ->selectRaw(
                'SUM(transaction_details.quantity) as total_sold'
            )
            ->selectRaw(
                'SUM(transaction_details.subtotal) as total_revenue'
            )
            ->groupBy(
                'products.id',
                'products.name'
            )
            ->orderByDesc('total_sold')
            ->limit(5)
            ->get()
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'total_sold' => (int) $product->total_sold,
                    'total_revenue' => (float) $product->total_revenue,
                ];
            });

        /*
        |--------------------------------------------------------------------------
        | 9. TRANSAKSI TERBARU
        |--------------------------------------------------------------------------
        */

        $recentTransactions = (clone $transactions)
            ->latest()
            ->limit(10)
            ->get([
                'id',
                'invoice_number',
                'customer_name',
                'total_price',
                'payment_method',
                'payment_status',
                'created_at',
            ]);

        /*
        |--------------------------------------------------------------------------
        | 10. PENGELUARAN TERBARU
        |--------------------------------------------------------------------------
        */

        $recentExpenses = (clone $expenses)
            ->latest('expense_date')
            ->latest('id')
            ->limit(10)
            ->get([
                'id',
                'expense_number',
                'category',
                'description',
                'amount',
                'expense_date',
                'payment_method',
            ]);

        /*
        |--------------------------------------------------------------------------
        | 11. KIRIM DATA KE INERTIA
        |--------------------------------------------------------------------------
        */

        return Inertia::render('Reports/Index', [

            'filters' => [
                'start_date' => $startDate->format('Y-m-d'),
                'end_date' => $endDate->format('Y-m-d'),
            ],

            'summary' => [
                'total_revenue' => (float) $totalRevenue,
                'total_transactions' => $totalTransactions,
                'average_transaction' => (float) $averageTransaction,

                // Data keuangan baru
                'total_expenses' => (float) $totalExpenses,
                'net_profit' => (float) $netProfit,
            ],

            // Grafik lama
            'dailySales' => $dailySales,
            'monthlySales' => $monthlySales,

            // Grafik baru
            'dailyExpenses' => $dailyExpenses,
            'monthlyExpenses' => $monthlyExpenses,

            // Produk terlaris
            'topProducts' => $topProducts,

            // Riwayat transaksi
            'recentTransactions' => $recentTransactions,

            // Riwayat pengeluaran
            'recentExpenses' => $recentExpenses,
        ]);
    }
}
