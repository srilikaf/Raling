<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        return Inertia::render('Dashboard', [
            'stats' => [
                'totalCategories' => Category::count(),
                'totalProducts' => Product::count(),
                'totalStock' => Product::sum('stock'),
                'availableProducts' => Product::where(
                    'is_available',
                    true
                )->count(),
            ],

            'latestProducts' => Product::with('category')
                ->latest()
                ->take(5)
                ->get(),

            'productsByCategory' => Category::withCount('products')
                ->orderBy('name')
                ->get(),
        ]);
    }
}
