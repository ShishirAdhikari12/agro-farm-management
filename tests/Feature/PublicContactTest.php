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
    ]);

    $this->get(route('contact'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Contact')
            ->where('siteSettings.farm_name', 'Green Valley Farm')
            ->where('siteSettings.phone', '+123456789')
            ->where('siteSettings.email', 'hello@example.com')
            ->where('siteSettings.website', 'https://example.com')
            ->where('siteSettings.address', 'Green Valley'),
        );
});
