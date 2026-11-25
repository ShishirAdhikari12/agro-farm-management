<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductCatalogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->call(CategorySeeder::class);

        $productsByCategory = [
            'vegetables' => ['Seasonal vegetables', 'Fresh carrots', 'Mustard greens', 'Leafy greens'],
            'honey' => ['Wildflower honey', 'Raw honey'],
            'dairy' => ['Fresh milk', 'Farm butter'],
            'farm-supplies' => ['Farm compost', 'Seed starter mix'],
            'pantry' => ['Seasonal produce box', 'Dried herbs'],
        ];

        foreach ($productsByCategory as $slug => $productNames) {
            $category = Category::query()->where('slug', $slug)->firstOrFail();

            foreach ($productNames as $name) {
                $productSlug = str($name)->slug()->toString();

                if (! Product::query()->where('slug', $productSlug)->exists()) {
                    Product::factory()->for($category)->create([
                        'name' => $name,
                        'slug' => $productSlug,
                    ]);
                }
            }
        }
    }
}
