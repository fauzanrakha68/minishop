<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@minishop.test'],
            [
                'name' => 'Admin',
                'password' => Hash::make('password123'),
                'is_admin' => true,
            ]
        );

        $categories = collect([
            'Elektronik',
            'Fashion',
            'Rumah Tangga',
            'Olahraga',
        ])->mapWithKeys(fn ($name) => [
            $name => Category::firstOrCreate(
                ['slug' => Str::slug($name)],
                ['name' => $name]
            ),
        ]);

        $products = [
            ['Elektronik', 'Headphone Nirkabel', 450000, 25, 'Headphone bluetooth dengan baterai tahan 30 jam.'],
            ['Elektronik', 'Power Bank 10000 mAh', 185000, 40, 'Power bank ringkas dengan dua port USB.'],
            ['Elektronik', 'Keyboard Mekanik', 520000, 15, 'Keyboard mekanik ukuran tenkeyless.'],
            ['Fashion', 'Kaos Katun Polos', 79000, 60, 'Kaos katun combed nyaman untuk harian.'],
            ['Fashion', 'Jaket Hoodie', 249000, 30, 'Hoodie fleece tebal dengan kantong depan.'],
            ['Rumah Tangga', 'Set Panci Stainless', 350000, 12, 'Set tiga panci stainless anti lengket.'],
            ['Rumah Tangga', 'Lampu Meja LED', 135000, 20, 'Lampu meja dengan tiga level kecerahan.'],
            ['Olahraga', 'Matras Yoga', 120000, 35, 'Matras yoga anti selip ketebalan 6 mm.'],
            ['Olahraga', 'Botol Minum 1 Liter', 65000, 50, 'Botol minum BPA free dengan tutup kedap.'],
            ['Olahraga', 'Tali Skipping', 45000, 0, 'Tali skipping adjustable. Stok habis untuk demo.'],
        ];

        foreach ($products as $i => [$category, $name, $price, $stock, $description]) {
            Product::updateOrCreate(
                ['name' => $name],
                [
                    'category_id' => $categories[$category]->id,
                    'description' => $description,
                    'price' => $price,
                    'stock' => $stock,
                    'image_url' => 'https://picsum.photos/seed/minishop' . ($i + 1) . '/600/400',
                ]
            );
        }
    }
}