<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;

class OrderController extends Controller
{
    public function index()
    {
        return OrderResource::collection(
            Order::with('items')->latest('id')->paginate(15)
        );
    }

    public function show(Order $order)
    {
        return new OrderResource($order->load('items'));
    }
}