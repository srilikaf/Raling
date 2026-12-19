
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
use App\Http\Controllers\UserController;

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
| Halaman yang membutuhkan autentikasi
|--------------------------------------------------------------------------
*/

Route::middleware(['auth'])->group(function () {

    // Manajemen User - Khusus Super Admin
    Route::middleware(['role:super_admin'])->group(function () {
        Route::get('/users', [UserController::class, 'index'])
            ->name('users.index');

        Route::post('/users', [UserController::class, 'store'])
            ->name('users.store');

        Route::put('/users/{user}', [UserController::class, 'update'])
            ->name('users.update');

        Route::delete('/users/{user}', [UserController::class, 'destroy'])
            ->name('users.destroy');
    });


    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Manajemen Kategori
    Route::resource('categories', CategoryController::class);

    // Manajemen Produk
    Route::resource('products', ProductController::class);

    Route::patch('/products/{product}/availability', [
        ProductController::class,
        'toggleAvailability',
    ])->name('products.toggle-availability');

    // Manajemen Transaksi
    Route::resource('transactions', TransactionController::class)
        ->only([
            'index',
            'create',
            'store',
            'show',
        ]);

    Route::patch('/transactions/{transaction}/payment', [
        TransactionController::class,
        'updatePayment',
    ])->name('transactions.update-payment');

    Route::patch('/transactions/{transaction}/status', [
        TransactionController::class,
        'updateStatus',
    ])->name('transactions.update-status');

    Route::get('/transactions/{transaction}/invoice', [
        TransactionController::class,
        'invoice',
    ])->name('transactions.invoice');

    // Laporan Penjualan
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

    // Manajemen Pelanggan
    Route::resource('customers', CustomerController::class)
        ->only(['index', 'store', 'update', 'destroy']);

});

/*
|--------------------------------------------------------------------------
| Route Autentikasi Laravel Breeze
|--------------------------------------------------------------------------
*/

require __DIR__.'/auth.php';
