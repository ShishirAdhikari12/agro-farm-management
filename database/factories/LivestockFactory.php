<?php

namespace Database\Factories;

use App\Models\Livestock;
use App\Models\LivestockCategory;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Livestock>
 */
class LivestockFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->word().' '.fake()->unique()->word();

        return [
            'livestock_category_id' => LivestockCategory::factory(),
            'name' => ucfirst($name),
            'slug' => Str::slug($name),
            'breed' => fake()->optional()->word(),
            'gender' => fake()->randomElement(['female', 'male', 'other']),
            'age' => fake()->numberBetween(1, 10).' years',
            'health_status' => fake()->randomElement(['Healthy', 'Under observation']),
            'description' => fake()->paragraph(),
            'featured' => false,
            'status' => 'published',
            'published_at' => now(),
        ];
    }

    public function draft(): static
    {
        return $this->state(fn (): array => [
            'status' => 'draft',
            'published_at' => null,
        ]);
    }
}
