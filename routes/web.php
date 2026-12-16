
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\DashboardController;

Route::get('/', function () {
    return redirect()->route('dashboard');
});

// Dashboard
Route::get('/dashboard', [DashboardController::class, 'index'])
    ->name('dashboard');

// Manajemen Kategori
Route::resource('categories', CategoryController::class);

// Manajemen Produk
Route::resource('products', ProductController::class);

Route::patch('/products/{product}/availability', 
    [ProductController::class, 'toggleAvailability']
)->name('products.toggle-availability');