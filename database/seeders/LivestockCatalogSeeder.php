<?php

namespace Database\Seeders;

use App\Models\Livestock;
use App\Models\LivestockCategory;
use Illuminate\Database\Seeder;

class LivestockCatalogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [];

        foreach ([
            'goats' => [
                'name' => 'Goats',
                'description' => 'Meet the goats raised on our farm.',
                'sort_order' => 1,
            ],
            'cattle' => [
                'name' => 'Cattle',
                'description' => 'Our dairy and farm cattle.',
                'sort_order' => 2,
            ],
            'poultry' => [
                'name' => 'Poultry',
                'description' => 'Chickens and other birds from the farm.',
                'sort_order' => 3,
            ],
            'sheep' => [
                'name' => 'Sheep',
                'description' => 'Sheep cared for on our hillside pastures.',
                'sort_order' => 4,
            ],
        ] as $slug => $attributes) {
            $categories[$slug] = LivestockCategory::query()->firstOrCreate(
                ['slug' => $slug],
                $attributes,
            );
        }

        foreach ([
            [
                'name' => 'Khari goat K-014',
                'slug' => 'khari-goat-k-014',
                'category' => 'goats',
                'breed' => 'Khari',
                'gender' => 'female',
                'age' => '18 months',
                'health_status' => 'Healthy',
                'description' => 'A friendly Khari doe who enjoys grazing with the herd.',
                'featured' => true,
            ],
            [
                'name' => 'Boer buck B-002',
                'slug' => 'boer-buck-b-002',
                'category' => 'goats',
                'breed' => 'Boer',
                'gender' => 'male',
                'age' => '2 years',
                'health_status' => 'Healthy',
                'description' => 'A calm, sturdy buck raised with the rest of the goat herd.',
                'featured' => false,
            ],
            [
                'name' => 'Jersey cow Moti',
                'slug' => 'jersey-cow-moti',
                'category' => 'cattle',
                'breed' => 'Jersey',
                'gender' => 'female',
                'age' => '4 years',
                'health_status' => 'Healthy',
                'description' => 'Moti is a gentle Jersey cow and a familiar face around the farm.',
                'featured' => true,
            ],
            [
                'name' => 'Holstein heifer G-008',
                'slug' => 'holstein-heifer-g-008',
                'category' => 'cattle',
                'breed' => 'Holstein',
                'gender' => 'female',
                'age' => '2 years',
                'health_status' => 'Under observation',
                'description' => 'A young heifer growing steadily with attentive daily care.',
                'featured' => false,
            ],
            [
                'name' => 'Rhode Island Red hen R-021',
                'slug' => 'rhode-island-red-hen-r-021',
                'category' => 'poultry',
                'breed' => 'Rhode Island Red',
                'gender' => 'female',
                'age' => '1 year',
                'health_status' => 'Healthy',
                'description' => 'An active hen who spends her days roaming the farmyard.',
                'featured' => false,
            ],
            [
                'name' => 'Baruwal ewe S-005',
                'slug' => 'baruwal-ewe-s-005',
                'category' => 'sheep',
                'breed' => 'Baruwal',
                'gender' => 'female',
                'age' => '2 years',
                'health_status' => 'Healthy',
                'description' => 'A hardy ewe accustomed to the cooler hillside pastures.',
                'featured' => false,
            ],
        ] as $attributes) {
            $categorySlug = $attributes['category'];
            unset($attributes['category']);

            Livestock::query()->firstOrCreate(
                ['slug' => $attributes['slug']],
                [
                    ...$attributes,
                    'livestock_category_id' => $categories[$categorySlug]->id,
                    'status' => 'published',
                    'published_at' => now(),
                ],
            );
        }
    }
}
