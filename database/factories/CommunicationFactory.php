<?php

namespace Database\Factories;

use App\Models\Communication;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Communication>
 */
class CommunicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'phone' => fake()->phoneNumber(),
            'email' => fake()->optional()->safeEmail(),
            'subject' => fake()->sentence(4),
            'message' => fake()->paragraph(),
            'source_type' => Communication::SOURCE_CONTACT,
            'source_id' => null,
            'status' => Communication::STATUS_NEW,
            'internal_notes' => null,
            'replied_via' => Communication::REPLIED_NONE,
            'replied_at' => null,
        ];
    }
}
