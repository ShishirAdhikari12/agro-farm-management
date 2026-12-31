<?php

namespace Database\Factories;

use App\Models\VisitBooking;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<VisitBooking>
 */
class VisitBookingFactory extends Factory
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
            'email' => fake()->safeEmail(),
            'phone' => '+9779800000000',
            'preferred_date' => now()->addDays(14)->toDateString(),
            'preferred_time' => '10:00',
            'visitor_count' => fake()->numberBetween(1, 10),
            'purpose' => fake()->randomElement(array_keys(VisitBooking::PURPOSES)),
            'message' => fake()->optional()->paragraph(),
            'status' => VisitBooking::STATUS_PENDING,
            'admin_notes' => null,
            'last_message' => null,
            'last_email' => null,
            'last_email_subject' => null,
            'communication_method' => VisitBooking::COMMUNICATION_NONE,
            'communication_status' => VisitBooking::COMMUNICATION_NONE,
            'sent_at' => null,
        ];
    }
}
