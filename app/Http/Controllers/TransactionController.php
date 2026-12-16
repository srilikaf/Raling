<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /*
    |--------------------------------------------------------------------------
    | Daftar Transaksi
    |--------------------------------------------------------------------------
    */

    public function index()
    {
        $transactions = Transaction::with('details.product')
            ->latest()
            ->paginate(10);

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Form Tambah Transaksi
    |--------------------------------------------------------------------------
    */

    public function create()
    {
        $products = Product::where('is_available', true)
            ->where('stock', '>', 0)
            ->get();

        return Inertia::render('Transactions/Create', [
            'products' => $products,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Simpan Transaksi
    |--------------------------------------------------------------------------
    */

    public function store(Request $request)
    {
        $validated = $request->validate([
            'customer_name' => 'required|string|max:255',
            'customer_phone' => 'nullable|string|max:20',
            'payment_method' => 'required|string|max:50',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        DB::transaction(function () use ($validated) {
            $totalPrice = 0;
            $items = [];

            // Gabungkan produk yang sama agar stok dihitung dengan benar.
            $groupedItems = collect($validated['items'])
                ->groupBy('product_id')
                ->map(function ($productItems) {
                    return $productItems->sum('quantity');
                });

            foreach ($groupedItems as $productId => $quantity) {
                $product = Product::whereKey($productId)
                    ->lockForUpdate()
                    ->firstOrFail();

                if (!$product->is_available || $product->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Stok produk {$product->name} tidak mencukupi atau produk tidak tersedia.",
                    ]);
                }

                $subtotal = $product->price * $quantity;
                $totalPrice += $subtotal;

                $items[] = [
                    'product_id' => $product->id,
                    'quantity' => $quantity,
                    'price' => $product->price,
                    'subtotal' => $subtotal,
                ];
            }

            // Buat transaksi utama.
            $transaction = Transaction::create([
                'invoice_number' => 'RAL-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                'customer_name' => $validated['customer_name'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'total_price' => $totalPrice,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'unpaid',
                'order_status' => 'pending',
                'notes' => $validated['notes'] ?? null,
            ]);

            // Simpan detail transaksi dan kurangi stok.
            foreach ($items as $item) {
                $transaction->details()->create($item);

                Product::whereKey($item['product_id'])
                    ->decrement('stock', $item['quantity']);
            }
        });

        return redirect()
            ->route('transactions.index')
            ->with('success', 'Transaksi berhasil dibuat.');
    }

    /*
    |--------------------------------------------------------------------------
    | Detail Transaksi
    |--------------------------------------------------------------------------
    */

    public function show(Transaction $transaction)
    {
        $transaction->load('details.product');

        return Inertia::render('Transactions/Show', [
            'transaction' => $transaction,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Cetak Invoice
    |--------------------------------------------------------------------------
    */

    public function invoice(Transaction $transaction)
    {
        $transaction->load('details.product');

        return Inertia::render('Transactions/Invoice', [
            'transaction' => $transaction,
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Update Status Pembayaran
    |--------------------------------------------------------------------------
    */

    public function updatePayment(Transaction $transaction)
    {
        DB::transaction(function () use ($transaction) {
            $transaction = Transaction::whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($transaction->order_status === 'cancelled') {
                throw ValidationException::withMessages([
                    'payment_status' => 'Transaksi yang dibatalkan tidak dapat dibayar.',
                ]);
            }

            if ($transaction->payment_status === 'paid') {
                return;
            }

            $transaction->update([
                'payment_status' => 'paid',
            ]);
        });

        return redirect()
            ->back()
            ->with('success', 'Pembayaran berhasil ditandai lunas.');
    }

    /*
    |--------------------------------------------------------------------------
    | Update Status Pesanan
    |--------------------------------------------------------------------------
    */

    public function updateStatus(Request $request, Transaction $transaction)
    {
        $validated = $request->validate([
            'order_status' => 'required|in:pending,processing,completed,cancelled',
        ]);

        DB::transaction(function () use ($transaction, $validated) {
            $transaction = Transaction::whereKey($transaction->id)
                ->lockForUpdate()
                ->firstOrFail();

            $newStatus = $validated['order_status'];

            // Transaksi yang sudah dibatalkan tidak dapat diubah.
            if ($transaction->order_status === 'cancelled') {
                throw ValidationException::withMessages([
                    'order_status' => 'Transaksi yang sudah dibatalkan tidak dapat diubah.',
                ]);
            }

            // Transaksi yang sudah selesai tidak dapat diubah.
            if ($transaction->order_status === 'completed') {
                throw ValidationException::withMessages([
                    'order_status' => 'Transaksi yang sudah selesai tidak dapat diubah.',
                ]);
            }

            // Pesanan hanya dapat diselesaikan jika sudah lunas.
            if (
                $newStatus === 'completed' &&
                $transaction->payment_status !== 'paid'
            ) {
                throw ValidationException::withMessages([
                    'order_status' => 'Pembayaran harus lunas sebelum pesanan diselesaikan.',
                ]);
            }

            // Proses pembatalan transaksi.
            if ($newStatus === 'cancelled') {
                if ($transaction->payment_status === 'paid') {
                    throw ValidationException::withMessages([
                        'order_status' => 'Transaksi yang sudah lunas tidak dapat dibatalkan melalui fitur ini.',
                    ]);
                }

                $transaction->load('details');

                // Kembalikan stok produk.
                foreach ($transaction->details as $detail) {
                    $product = Product::whereKey($detail->product_id)
                        ->lockForUpdate()
                        ->firstOrFail();

                    $product->increment('stock', $detail->quantity);
                }

                $transaction->update([
                    'order_status' => 'cancelled',
                    'payment_status' => 'cancelled',
                ]);

                return;
            }

            // Simpan status pesanan baru.
            $transaction->update([
                'order_status' => $newStatus,
            ]);
        });

        return redirect()
            ->back()
            ->with('success', 'Status pesanan berhasil diperbarui.');
    }
}
