<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CheckoutTest extends TestCase
{
    use RefreshDatabase;

    private function makeProduct(string $name, int $price, int $stock): Product
    {
        $category = Category::firstOrCreate(
            ['slug' => 'umum'],
            ['name' => 'Umum']
        );

        return Product::create([
            'category_id' => $category->id,
            'name' => $name,
            'price' => $price,
            'stock' => $stock,
        ]);
    }

    private function payload(array $items): array
    {
        return [
            'customer_name' => 'Budi',
            'customer_phone' => '081234567890',
            'customer_address' => 'Jl. Merdeka No. 1, Bandung',
            'items' => $items,
        ];
    }

    public function test_checkout_creates_order_and_reduces_stock(): void
    {
        $a = $this->makeProduct('Produk A', 100000, 10);
        $b = $this->makeProduct('Produk B', 50000, 5);

        $response = $this->postJson('/api/checkout', $this->payload([
            ['product_id' => $a->id, 'quantity' => 2],
            ['product_id' => $b->id, 'quantity' => 1],
        ]));

        $response->assertCreated()
            ->assertJsonPath('data.total', 250000)
            ->assertJsonCount(2, 'data.items');

        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseHas('products', ['id' => $a->id, 'stock' => 8]);
        $this->assertDatabaseHas('products', ['id' => $b->id, 'stock' => 4]);
    }

    public function test_checkout_rejects_quantity_above_stock(): void
    {
        $product = $this->makeProduct('Produk A', 100000, 3);

        $this->postJson('/api/checkout', $this->payload([
            ['product_id' => $product->id, 'quantity' => 4],
        ]))->assertUnprocessable();

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 3]);
    }

    public function test_checkout_ignores_price_sent_by_client(): void
    {
        $product = $this->makeProduct('Produk A', 100000, 10);

        $this->postJson('/api/checkout', $this->payload([
            ['product_id' => $product->id, 'quantity' => 2, 'price' => 1],
        ]))
            ->assertCreated()
            ->assertJsonPath('data.total', 200000);
    }

    public function test_failed_checkout_does_not_reduce_any_stock(): void
    {
        $ok = $this->makeProduct('Produk A', 100000, 10);
        $soldOut = $this->makeProduct('Produk B', 50000, 0);

        $this->postJson('/api/checkout', $this->payload([
            ['product_id' => $ok->id, 'quantity' => 1],
            ['product_id' => $soldOut->id, 'quantity' => 1],
        ]))->assertUnprocessable();

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseHas('products', ['id' => $ok->id, 'stock' => 10]);
    }
}