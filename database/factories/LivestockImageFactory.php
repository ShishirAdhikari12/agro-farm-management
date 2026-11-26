<?php

namespace Database\Factories;

use App\Models\Livestock;
use App\Models\LivestockImage;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LivestockImage>
 */
class LivestockImageFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'livestock_id' => Livestock::factory(),
            'image_path' => 'livestock/sample.webp',
            'alt_text' => fake()->optional()->sentence(),
            'sort_order' => 0,
        ];
    }
}
