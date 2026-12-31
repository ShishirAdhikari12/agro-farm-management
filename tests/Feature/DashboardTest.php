<?php

use App\Models\Communication;
use App\Models\User;
use App\Models\VisitBooking;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('admin.dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    Communication::factory()->create([
        'name' => 'Recent visitor',
        'status' => Communication::STATUS_NEW,
        'created_at' => now(),
    ]);
    VisitBooking::factory()->create([
        'status' => VisitBooking::STATUS_PENDING,
    ]);

    $this->actingAs($user);

    $this->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('summary.new_messages', 1)
            ->where('summary.today_messages', 1)
            ->where('summary.total_messages', 1)
            ->where('summary.pending_visit_bookings', 1)
            ->has('latestMessages', 1)
            ->where('latestMessages.0.name', 'Recent visitor'),
        );
});
