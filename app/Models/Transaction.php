<?php

namespace App\Models;

use App\Models\TransactionDetail;
use App\Models\Customer;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'customer_id',
        'invoice_number',
        'customer_name',
        'customer_phone',
        'total_price',
        'payment_method',
        'payment_status',
        'order_status',
        'notes',
    ];

    /*
    |--------------------------------------------------------------------------
    | Relasi ke Pelanggan
    |--------------------------------------------------------------------------
    */

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    /*
    |--------------------------------------------------------------------------
    | Relasi ke Detail Transaksi
    |--------------------------------------------------------------------------
    */

    public function details()
    {
        return $this->hasMany(TransactionDetail::class);
    }
}
