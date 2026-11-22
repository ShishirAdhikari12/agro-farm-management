<?php

use App\Models\SiteSetting;
use App\Models\User;

test('site settings can be updated without creating duplicate records', function () {
    $user = User::factory()->create();
    $settings = SiteSetting::create([
        'farm_name' => 'Original Farm',
        'tagline' => 'Original tagline',
    ]);

    $response = $this
        ->actingAs($user)
        ->from(route('siteSettingsRoutes.edit'))
        ->put(route('siteSettingsRoutes.update'), [
            'farm_name' => 'Renamed Farm',
            'tagline' => 'Updated tagline',
            'hero_title' => 'Fresh vegetables',
            'hero_subtitle' => 'From our fields',
            'phone' => '+977 9800000000',
            'email' => 'farm@example.com',
            'website' => 'https://example.com',
            'address' => 'Chitwan, Nepal',
            'facebook' => 'https://facebook.com/farm',
            'instagram' => 'https://instagram.com/farm',
            'youtube' => 'https://youtube.com/@farm',
            'tiktok' => 'https://tiktok.com/@farm',
            'whatsapp' => '+977 9800000000',
        ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('siteSettingsRoutes.edit'));

    expect(SiteSetting::query()->count())->toBe(1);

    $settings->refresh();
    expect($settings->farm_name)->toBe('Renamed Farm');
    expect($settings->tagline)->toBe('Updated tagline');
    expect($settings->hero_title)->toBe('Fresh vegetables');
    expect($settings->email)->toBe('farm@example.com');
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
