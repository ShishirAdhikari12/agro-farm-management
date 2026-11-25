<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach ([
            ['name' => 'Vegetables', 'slug' => 'vegetables', 'sort_order' => 1],
            ['name' => 'Honey', 'slug' => 'honey', 'sort_order' => 2],
            ['name' => 'Dairy', 'slug' => 'dairy', 'sort_order' => 3],
            ['name' => 'Farm supplies', 'slug' => 'farm-supplies', 'sort_order' => 4],
            ['name' => 'Pantry', 'slug' => 'pantry', 'sort_order' => 5],
        ] as $attributes) {
            if (! Category::query()->where('slug', $attributes['slug'])->exists()) {
                Category::factory()->create($attributes + ['description' => fake()->sentence()]);
            }
        }
    }
}
