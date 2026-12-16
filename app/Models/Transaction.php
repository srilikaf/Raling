<?php

namespace App\Models;

use App\Models\TransactionDetail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_number',
        'customer_name',
        'customer_phone',
        'total_price',
        'payment_method',
        'payment_status',
        'order_status',
        'notes',
    ];

    public function details()
    {
        return $this->hasMany(TransactionDetail::class);
    }
}
