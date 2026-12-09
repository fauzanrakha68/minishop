<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::create([
            'name' => 'Admin',
            'email' => 'admin@minishop.test',
            'password' => Hash::make('password123'),
            'is_admin' => true,
        ]);
    }

    private function product(int $stock = 5): Product
    {
        $category = Category::firstOrCreate(['slug' => 'umum'], ['name' => 'Umum']);

        return Product::create([
            'category_id' => $category->id,
            'name' => 'Item',
            'price' => 1000,
            'stock' => $stock,
        ]);
    }

    public function test_login_returns_token_for_admin(): void
    {
        $this->admin();

        $this->postJson('/api/admin/login', [
            'email' => 'admin@minishop.test',
            'password' => 'password123',
        ])->assertOk()->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']]);
    }

    public function test_login_rejects_wrong_password_and_non_admin(): void
    {
        $this->admin();
        User::create(['name' => 'U', 'email' => 'u@x.test', 'password' => Hash::make('secret123')]);

        $this->postJson('/api/admin/login', ['email' => 'admin@minishop.test', 'password' => 'salah'])
            ->assertStatus(422);
        $this->postJson('/api/admin/login', ['email' => 'u@x.test', 'password' => 'secret123'])
            ->assertStatus(422);
    }

    public function test_admin_routes_require_authentication(): void
    {
        $this->getJson('/api/admin/products')->assertStatus(401);
        $this->getJson('/api/admin/orders')->assertStatus(401);
    }

    public function test_non_admin_is_forbidden(): void
    {
        $user = User::create(['name' => 'U', 'email' => 'u@x.test', 'password' => Hash::make('secret123')]);

        $this->actingAs($user, 'sanctum')->getJson('/api/admin/products')->assertStatus(403);
    }

    public function test_admin_can_create_update_and_delete_product(): void
    {
        $admin = $this->admin();
        $category = Category::create(['name' => 'Umum', 'slug' => 'umum']);

        $id = $this->actingAs($admin, 'sanctum')->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => 'Baru',
            'price' => 5000,
            'stock' => 3,
        ])->assertStatus(201)->json('data.id');

        $this->putJson("/api/admin/products/{$id}", [
            'category_id' => $category->id,
            'name' => 'Diubah',
            'price' => 6000,
            'stock' => 4,
        ])->assertOk()->assertJsonPath('data.name', 'Diubah');

        $this->deleteJson("/api/admin/products/{$id}")->assertNoContent();
    }

    public function test_product_validation_rejects_negative_price(): void
    {
        $admin = $this->admin();
        $category = Category::create(['name' => 'Umum', 'slug' => 'umum']);

        $this->actingAs($admin, 'sanctum')->postJson('/api/admin/products', [
            'category_id' => $category->id,
            'name' => 'X',
            'price' => -1,
            'stock' => 1,
        ])->assertStatus(422)->assertJsonValidationErrors('price');
    }

    public function test_deleting_ordered_product_keeps_order_history(): void
    {
        $admin = $this->admin();
        $product = $this->product();

        $number = $this->postJson('/api/checkout', [
            'customer_name' => 'Budi',
            'customer_phone' => '0812345678',
            'customer_address' => 'Jl. Merdeka 1',
            'items' => [['product_id' => $product->id, 'quantity' => 1]],
        ])->json('data.order_number');

        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/products/{$product->id}")
            ->assertNoContent();

        $this->getJson("/api/orders/{$number}")
            ->assertOk()->assertJsonPath('data.items.0.product_name', 'Item');
    }

    public function test_admin_can_list_and_view_orders(): void
    {
        $admin = $this->admin();
        $product = $this->product();

        $number = $this->postJson('/api/checkout', [
            'customer_name' => 'Budi',
            'customer_phone' => '0812345678',
            'customer_address' => 'Jl. Merdeka 1',
            'items' => [['product_id' => $product->id, 'quantity' => 2]],
        ])->json('data.order_number');

        $order = Order::where('order_number', $number)->firstOrFail();

        $this->actingAs($admin, 'sanctum')->getJson('/api/admin/orders')
            ->assertOk()->assertJsonPath('data.0.order_number', $number);

        $this->getJson("/api/admin/orders/{$order->id}")
            ->assertOk()->assertJsonPath('data.items.0.quantity', 2);
    }
}