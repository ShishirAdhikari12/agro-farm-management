<?php

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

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

test('uploaded site images are served as optimized webp conversions', function () {
    Storage::fake('public');

    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->put(route('siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            'logo' => UploadedFile::fake()->image('logo.jpg', 1000, 1000),
            'favicon' => UploadedFile::fake()->image('favicon.png', 256, 256),
            'hero_image' => UploadedFile::fake()->image('hero.jpg', 2400, 1600),
        ])
        ->assertSessionHasNoErrors();

    $settings = SiteSetting::query()->firstOrFail();

    foreach ([
        'logo' => ['logo', 500],
        'favicon' => ['favicon', 64],
        'hero' => ['hero', 1920],
    ] as $collection => [$conversion, $maxWidth]) {
        $media = $settings->getFirstMedia($collection);

        expect($media)->not->toBeNull();
        expect($media->hasGeneratedConversion($conversion))->toBeTrue();

        $convertedImage = getimagesize($media->getPath($conversion));

        expect($convertedImage['mime'])->toBe('image/webp');
        expect($convertedImage[0])->toBeLessThanOrEqual($maxWidth);
        expect(filesize($media->getPath($conversion)))
            ->toBeLessThan(filesize($media->getPath()));
    }
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
