<?php

use App\Models\User;
use App\Models\VisitBooking;
use Inertia\Testing\AssertableInertia as Assert;

function validVisitBookingData(array $overrides = []): array
{
    return array_merge([
        'name' => 'Avery Visitor',
        'email' => 'avery@example.com',
        'phone' => '+977 9800000000',
        'preferred_date' => now()->addDays(3)->toDateString(),
        'preferred_time' => '14:30',
        'visitor_count' => 3,
        'purpose' => 'educational',
        'message' => 'We are visiting for a school project.',
    ], $overrides);
}

test('visitors can submit a farm visit request and receive a success toast', function () {
    $this->get(route('visit-bookings.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/VisitBooking')
            ->where('purposes.educational', 'Educational')
            ->where('purposes.farm_tour', 'Farm Tour'),
        );

    $this->from(route('visit-bookings.create'))
        ->post(route('visit-bookings.store'), validVisitBookingData())
        ->assertRedirect(route('visit-bookings.create'))
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Your farm visit request has been submitted. We will be in touch soon.',
        ]);

    $booking = VisitBooking::query()->firstOrFail();
    expect($booking->status)->toBe(VisitBooking::STATUS_PENDING)
        ->and($booking->communication_method)->toBe(VisitBooking::COMMUNICATION_NONE)
        ->and($booking->communication_status)->toBe(VisitBooking::COMMUNICATION_NONE);

    $this->assertDatabaseHas('visit_bookings', [
        'id' => $booking->id,
        'name' => 'Avery Visitor',
        'email' => 'avery@example.com',
        'phone' => '+977 9800000000',
        'preferred_date' => now()->addDays(3)->toDateString(),
        'preferred_time' => '14:30',
        'visitor_count' => 3,
        'purpose' => 'educational',
        'status' => VisitBooking::STATUS_PENDING,
    ]);
});

test('visit request validation rejects past dates invalid phone and email and fewer than one visitor', function () {
    $this->from(route('visit-bookings.create'))
        ->post(route('visit-bookings.store'), validVisitBookingData([
            'email' => 'not-an-email',
            'phone' => 'letters only',
            'preferred_date' => now()->subDay()->toDateString(),
            'visitor_count' => 0,
        ]))
        ->assertRedirect(route('visit-bookings.create'))
        ->assertSessionHasErrors([
            'email',
            'phone',
            'preferred_date',
            'visitor_count',
        ]);

    $this->from(route('visit-bookings.create'))
        ->post(route('visit-bookings.store'), [])
        ->assertRedirect(route('visit-bookings.create'))
        ->assertSessionHasErrors([
            'name',
            'email',
            'phone',
            'preferred_date',
            'preferred_time',
            'visitor_count',
        ]);

    $this->assertDatabaseCount('visit_bookings', 0);
});

test('visit purpose and message are optional', function () {
    $this->from(route('visit-bookings.create'))
        ->post(route('visit-bookings.store'), validVisitBookingData([
            'purpose' => '',
            'message' => '',
        ]))
        ->assertRedirect(route('visit-bookings.create'))
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('visit_bookings', [
        'purpose' => null,
        'message' => null,
    ]);
});

test('admin can search and filter visit bookings by status', function () {
    $admin = User::factory()->create();
    $matchingBooking = VisitBooking::factory()->create([
        'name' => 'Kavita Shrestha',
        'status' => VisitBooking::STATUS_CONFIRMED,
    ]);
    VisitBooking::factory()->create([
        'name' => 'Kavita Shrestha',
        'status' => VisitBooking::STATUS_PENDING,
    ]);
    VisitBooking::factory()->create([
        'name' => 'Other Visitor',
        'status' => VisitBooking::STATUS_CONFIRMED,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.visit-bookings.index', [
            'search' => 'Kavita',
            'status' => VisitBooking::STATUS_CONFIRMED,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/visit-bookings/Index')
            ->has('bookings.data', 1)
            ->where('bookings.data.0.id', $matchingBooking->id)
            ->where('bookings.data.0.name', 'Kavita Shrestha')
            ->where('filters.status', VisitBooking::STATUS_CONFIRMED),
        );
});

test('admin bookings are newest first and paginated', function () {
    $admin = User::factory()->create();
    $oldestBooking = VisitBooking::factory()->create([
        'created_at' => now()->subDays(3),
    ]);
    $latestBooking = VisitBooking::factory()->create([
        'created_at' => now(),
    ]);
    VisitBooking::factory()->count(14)->create([
        'created_at' => now()->subDays(2),
    ]);

    $this->actingAs($admin)
        ->get(route('admin.visit-bookings.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('bookings.per_page', 15)
            ->where('bookings.total', 16)
            ->has('bookings.data', 15)
            ->where('bookings.data.0.id', $latestBooking->id),
        );

    $this->actingAs($admin)
        ->get(route('admin.visit-bookings.index', ['page' => 2]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('bookings.per_page', 15)
            ->where('bookings.total', 16)
            ->has('bookings.data', 1)
            ->where('bookings.data.0.id', $oldestBooking->id)
            ->where('filters.search', ''),
        );
});

test('admin can review details update status notes and record communication attempts', function () {
    $admin = User::factory()->create();
    $booking = VisitBooking::factory()->create([
        'status' => VisitBooking::STATUS_PENDING,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.visit-bookings.show', $booking))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/visit-bookings/Show')
            ->where('booking.id', $booking->id)
            ->where('booking.preferred_time', '10:00')
            ->where('booking.status', VisitBooking::STATUS_PENDING),
        );

    $this->patch(route('admin.visit-bookings.status', $booking), [
        'status' => VisitBooking::STATUS_CONFIRMED,
    ])
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Visit booking status updated.',
        ]);

    $this->patch(route('admin.visit-bookings.notes', $booking), [
        'admin_notes' => 'Confirm the group size before the tour.',
    ])
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Visit booking notes saved.',
        ]);

    $this->patch(route('admin.visit-bookings.communication', $booking), [
        'channel' => 'whatsapp',
        'message' => 'Your farm tour is confirmed.',
    ])
        ->assertRedirect()
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Communication marked as initiated.',
        ]);

    $this->patch(route('admin.visit-bookings.communication', $booking), [
        'channel' => 'email',
        'email_subject' => 'Farm visit details',
        'email_body' => 'We look forward to welcoming your group.',
    ])->assertRedirect();

    $this->assertDatabaseHas('visit_bookings', [
        'id' => $booking->id,
        'status' => VisitBooking::STATUS_CONFIRMED,
        'admin_notes' => 'Confirm the group size before the tour.',
        'communication_method' => VisitBooking::METHOD_EMAIL,
        'communication_status' => VisitBooking::COMMUNICATION_INITIATED,
        'last_message' => 'Your farm tour is confirmed.',
        'last_email_subject' => 'Farm visit details',
        'last_email' => 'We look forward to welcoming your group.',
    ]);
    expect($booking->fresh()->sent_at)->not->toBeNull();
});

test('recording the first call marks a pending booking contacted and rejects empty replies', function () {
    $admin = User::factory()->create();
    $booking = VisitBooking::factory()->create([
        'status' => VisitBooking::STATUS_PENDING,
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.visit-bookings.communication', $booking), [
            'channel' => 'phone',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('visit_bookings', [
        'id' => $booking->id,
        'status' => VisitBooking::STATUS_CONTACTED,
        'communication_method' => VisitBooking::METHOD_PHONE,
        'communication_status' => VisitBooking::COMMUNICATION_INITIATED,
    ]);

    $this->patch(route('admin.visit-bookings.communication', $booking), [
        'channel' => 'whatsapp',
        'message' => '',
    ])->assertSessionHasErrors(['message']);

    $this->patch(route('admin.visit-bookings.communication', $booking), [
        'channel' => 'email',
        'email_subject' => '',
        'email_body' => '',
    ])->assertSessionHasErrors(['email_subject', 'email_body']);
});

test('admin can delete a visit booking', function () {
    $admin = User::factory()->create();
    $booking = VisitBooking::factory()->create();

    $this->actingAs($admin)
        ->delete(route('admin.visit-bookings.destroy', $booking))
        ->assertRedirect(route('admin.visit-bookings.index'))
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Visit booking deleted.',
        ]);

    $this->assertDatabaseMissing('visit_bookings', [
        'id' => $booking->id,
    ]);
});

test('guests cannot access visit booking management', function () {
    $booking = VisitBooking::factory()->create();

    $this->get(route('admin.visit-bookings.index'))
        ->assertRedirect(route('login'));
    $this->get(route('admin.visit-bookings.show', $booking))
        ->assertRedirect(route('login'));
    $this->delete(route('admin.visit-bookings.destroy', $booking))
        ->assertRedirect(route('login'));

    $this->assertDatabaseHas('visit_bookings', ['id' => $booking->id]);
});
