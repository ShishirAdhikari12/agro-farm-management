<?php

use App\Models\SiteSetting;
use Inertia\Testing\AssertableInertia as Assert;

test('public visitors can view the contact page with configured details', function () {
    SiteSetting::query()->create([
        'farm_name' => 'Green Valley Farm',
        'phone' => '+123456789',
        'email' => 'hello@example.com',
        'website' => 'https://example.com',
        'address' => 'Green Valley',
        'business_hours' => "Monday-Friday: 9 AM-5 PM\nSaturday: 9 AM-1 PM",
        'map_embed_url' => 'https://www.google.com/maps/embed?pb=location',
        'facebook' => 'https://facebook.com/farm',
        'instagram' => 'https://instagram.com/farm',
        'youtube' => 'https://youtube.com/@farm',
        'tiktok' => 'https://tiktok.com/@farm',
        'whatsapp' => '+123456789',
    ]);

    $this->get(route('contact'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Contact')
            ->where('siteSettings.farm_name', 'Green Valley Farm')
            ->where('siteSettings.phone', '+123456789')
            ->where('siteSettings.email', 'hello@example.com')
            ->where('siteSettings.website', 'https://example.com')
            ->where('siteSettings.address', 'Green Valley')
            ->where('siteSettings.business_hours', "Monday-Friday: 9 AM-5 PM\nSaturday: 9 AM-1 PM")
            ->where('siteSettings.map_embed_url', 'https://www.google.com/maps/embed?pb=location')
            ->where('siteSettings.facebook', 'https://facebook.com/farm')
            ->where('siteSettings.instagram', 'https://instagram.com/farm')
            ->where('siteSettings.youtube', 'https://youtube.com/@farm')
            ->where('siteSettings.tiktok', 'https://tiktok.com/@farm')
            ->where('siteSettings.whatsapp', '+123456789'),
        );
});

test('visitors can submit a valid contact message', function () {
    $this->from(route('contact'))
        ->post(route('contact.store'), [
            'name' => 'Avery Visitor',
            'phone' => '+123456789',
            'email' => 'avery@example.com',
            'subject' => 'Farm visit',
            'message' => 'What are your visiting hours?',
        ])
        ->assertRedirect(route('contact'))
        ->assertInertiaFlash('toast', [
            'type' => 'success',
            'message' => 'Thank you for your message. We will be in touch soon.',
        ]);

    $this->assertDatabaseHas('communications', [
        'name' => 'Avery Visitor',
        'phone' => '+123456789',
        'email' => 'avery@example.com',
        'subject' => 'Farm visit',
        'message' => 'What are your visiting hours?',
        'source_type' => 'contact',
        'source_id' => null,
        'status' => 'new',
        'replied_via' => 'none',
    ]);
});

test('contact email is optional and a phone number is required', function () {
    $this->from(route('contact'))
        ->post(route('contact.store'), [
            'name' => 'Avery Visitor',
            'phone' => '+123456789',
            'subject' => 'Farm visit',
            'message' => 'What are your visiting hours?',
        ])
        ->assertRedirect(route('contact'))
        ->assertSessionHasNoErrors();

    $this->assertDatabaseHas('communications', [
        'email' => null,
        'source_type' => 'contact',
    ]);

    $this->from(route('contact'))
        ->post(route('contact.store'), [
            'name' => 'Avery Visitor',
            'subject' => 'Farm visit',
            'message' => 'What are your visiting hours?',
        ])
        ->assertRedirect(route('contact'))
        ->assertSessionHasErrors(['phone']);

    $this->assertDatabaseCount('communications', 1);
});

test('public contact submissions are rate limited', function () {
    $payload = [
        'name' => 'Avery Visitor',
        'phone' => '+123456789',
        'email' => 'avery@example.com',
        'subject' => 'Farm visit',
        'message' => 'What are your visiting hours?',
    ];

    foreach (range(1, 5) as $_) {
        $this->post(route('contact.store'), $payload)->assertRedirect();
    }

    $this->post(route('contact.store'), $payload)->assertStatus(429);

    $this->assertDatabaseCount('communications', 5);
});
