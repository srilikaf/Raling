<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class ExpenseController extends Controller
{
    /**
     * Menampilkan daftar pengeluaran.
     */
    public function index(Request $request)
    {
        $query = Expense::query();

        // Pencarian berdasarkan nomor atau keterangan
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('expense_number', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter kategori
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        // Filter tanggal awal
        if ($request->filled('start_date')) {
            $query->whereDate(
                'expense_date',
                '>=',
                $request->start_date
            );
        }

        // Filter tanggal akhir
        if ($request->filled('end_date')) {
            $query->whereDate(
                'expense_date',
                '<=',
                $request->end_date
            );
        }

        // Menghitung total pengeluaran sesuai filter
        $totalExpenses = (clone $query)->sum('amount');

        // Mengambil data pengeluaran
        $expenses = $query
            ->latest('expense_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,

            'filters' => [
                'search' => $request->search ?? '',
                'category' => $request->category ?? '',
                'start_date' => $request->start_date ?? '',
                'end_date' => $request->end_date ?? '',
            ],

            'totalExpenses' => $totalExpenses,

            'categories' => Expense::select('category')
                ->distinct()
                ->orderBy('category')
                ->pluck('category'),
        ]);
    }

    /**
     * Menyimpan pengeluaran baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'category' => 'required|string|max:100',
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:1',
            'expense_date' => 'required|date',
            'payment_method' => 'required|string|max:50',
            'notes' => 'nullable|string|max:1000',
        ], [
            'category.required' => 'Kategori pengeluaran wajib diisi.',
            'description.required' => 'Keterangan pengeluaran wajib diisi.',
            'amount.required' => 'Nominal pengeluaran wajib diisi.',
            'amount.min' => 'Nominal pengeluaran harus lebih dari nol.',
            'expense_date.required' => 'Tanggal pengeluaran wajib diisi.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
        ]);

        // Membuat nomor pengeluaran otomatis
        $validated['expense_number'] =
            'EXP-' . now()->format('YmdHis') . '-' . Str::upper(Str::random(4));

        Expense::create($validated);

        return redirect()
            ->route('expenses.index')
            ->with('success', 'Pengeluaran berhasil ditambahkan.');
    }

    /**
     * Memperbarui pengeluaran.
     */
    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'category' => 'required|string|max:100',
            'description' => 'required|string|max:255',
            'amount' => 'required|numeric|min:1',
            'expense_date' => 'required|date',
            'payment_method' => 'required|string|max:50',
            'notes' => 'nullable|string|max:1000',
        ], [
            'category.required' => 'Kategori pengeluaran wajib diisi.',
            'description.required' => 'Keterangan pengeluaran wajib diisi.',
            'amount.required' => 'Nominal pengeluaran wajib diisi.',
            'amount.min' => 'Nominal pengeluaran harus lebih dari nol.',
            'expense_date.required' => 'Tanggal pengeluaran wajib diisi.',
            'payment_method.required' => 'Metode pembayaran wajib dipilih.',
        ]);

        // Nomor pengeluaran tidak berubah ketika diedit
        $expense->update($validated);

        return redirect()
            ->route('expenses.index')
            ->with('success', 'Pengeluaran berhasil diperbarui.');
    }

    /**
     * Menghapus pengeluaran.
     */
    public function destroy(Expense $expense)
    {
        $expense->delete();

        return redirect()
            ->route('expenses.index')
            ->with('success', 'Pengeluaran berhasil dihapus.');
    }
}
