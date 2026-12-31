<?php

namespace Database\Factories;

use App\Models\GalleryItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<GalleryItem>
 */
class GalleryItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'category' => fake()->randomElement(['Farm landscape', 'Equipment', 'Events']),
            'source_type' => 'upload',
            'source_id' => null,
            'source_media_id' => null,
            'is_pinned' => false,
            'pin_order' => null,
            'display_order' => 0,
        ];
    }
}
