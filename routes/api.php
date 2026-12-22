<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{product}', [ProductController::class, 'show']);
Route::get('/categories', [CategoryController::class, 'index']);
Route::post('/checkout', [OrderController::class, 'checkout'])->middleware('throttle:10,1,checkout');
Route::get('/orders/{order:order_number}', [OrderController::class, 'show'])->middleware('throttle:30,1,orders');

Route::post('/admin/login', [AdminAuthController::class, 'login'])
    ->middleware('throttle:5,1,login');

Route::middleware(['auth:sanctum', 'admin'])
->prefix('admin')
->group(function () {
    Route::post('/logout', [AdminAuthController::class, 'logout']);
    Route::apiResource('products', AdminProductController::class);
    Route::get('/orders', [AdminOrderController::class, 'index']);
    Route::get('/orders/{order}', [AdminOrderController::class, 'show']);
});