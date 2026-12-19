
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\CustomerController;

/*
|--------------------------------------------------------------------------
| Halaman Utama
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return redirect()->route('dashboard');
});

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

Route::get('/dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

/*
|--------------------------------------------------------------------------
| Manajemen Kategori
|--------------------------------------------------------------------------
*/

Route::resource('categories', CategoryController::class);

/*
|--------------------------------------------------------------------------
| Manajemen Produk
|--------------------------------------------------------------------------
*/

Route::resource('products', ProductController::class);

Route::patch('/products/{product}/availability', [
    ProductController::class,
    'toggleAvailability',
])->name('products.toggle-availability');

/*
|--------------------------------------------------------------------------
| Manajemen Transaksi
|--------------------------------------------------------------------------
*/

// Daftar, tambah, simpan, dan detail transaksi
Route::resource('transactions', TransactionController::class)
    ->only([
        'index',
        'create',
        'store',
        'show',
    ]);

// Pembaruan status pembayaran
Route::patch('/transactions/{transaction}/payment', [
    TransactionController::class,
    'updatePayment',
])->name('transactions.update-payment');

// Pembaruan status pesanan
Route::patch('/transactions/{transaction}/status', [
    TransactionController::class,
    'updateStatus',
])->name('transactions.update-status');

// Cetak invoice transaksi
Route::get('/transactions/{transaction}/invoice', [
    TransactionController::class,
    'invoice',
])->name('transactions.invoice');

/*
|--------------------------------------------------------------------------
| Laporan Penjualan
|--------------------------------------------------------------------------
*/

Route::get('/reports', [ReportController::class, 'index'])
    ->name('reports.index');


// Pengaturan Toko
Route::get('/settings', [SettingController::class, 'index'])
    ->name('settings.index');

Route::put('/settings', [SettingController::class, 'update'])
    ->name('settings.update');

// Manajemen Pengeluaran
Route::resource('expenses', ExpenseController::class)
    ->only(['index', 'store', 'update', 'destroy']);


/*
|--------------------------------------------------------------------------
| Manajemen Pelanggan
|--------------------------------------------------------------------------
*/

Route::resource('customers', CustomerController::class)
    ->only([
        'index',
        'store',
        'update',
        'destroy',
    ]);
