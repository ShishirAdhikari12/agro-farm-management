<?php

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('site settings can be updated without creating duplicate records', function () {
    $user = User::factory()->create();
    $settings = SiteSetting::create([
        'farm_name' => 'Original Farm',
        'tagline' => 'Original tagline',
    ]);

    $response = $this
        ->actingAs($user)
        ->from(route('admin.siteSettingsRoutes.edit'))
        ->put(route('admin.siteSettingsRoutes.update'), [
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
        ->assertRedirect(route('admin.siteSettingsRoutes.edit'));

    expect(SiteSetting::query()->count())->toBe(1);

    $settings->refresh();
    expect($settings->farm_name)->toBe('Renamed Farm');
    expect($settings->tagline)->toBe('Updated tagline');
    expect($settings->hero_title)->toBe('Fresh vegetables');
    expect($settings->email)->toBe('farm@example.com');
});

test('only optimized webp files are stored for uploaded site images', function () {
    Storage::fake('public');

    $user = User::factory()->create();
    $uploads = [
        'logo' => UploadedFile::fake()->image('logo.jpg', 1000, 1000),
        'favicon' => UploadedFile::fake()->image('favicon.png', 256, 256),
        'hero_image' => UploadedFile::fake()->image('hero.jpg', 2400, 1600),
    ];

    $this
        ->actingAs($user)
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            ...$uploads,
        ])
        ->assertSessionHasNoErrors();

    $settings = SiteSetting::query()->firstOrFail();

    foreach ([
        'logo' => ['logo', 'logo', 500],
        'favicon' => ['favicon', 'favicon', 64],
        'hero' => ['hero_image', 'hero', 1440],
    ] as $collection => [$upload, $conversion, $maxWidth]) {
        $media = $settings->getFirstMedia($collection);

        expect($media)->not->toBeNull();
        expect($media->mime_type)->toBe('image/webp');
        expect(pathinfo($media->getPath(), PATHINFO_EXTENSION))->toBe('webp');
        expect($media->hasGeneratedConversion($conversion))->toBe($collection === 'hero');

        $optimizedImage = getimagesize($media->getPath());

        expect($optimizedImage['mime'])->toBe('image/webp');
        expect($optimizedImage[0])->toBeLessThanOrEqual($maxWidth);
        expect(filesize($media->getPath()))->toBeLessThan($uploads[$upload]->getSize());
    }

    $heroMedia = $settings->getFirstMedia('hero');
    $heroConversion = getimagesize($heroMedia->getPath('hero'));

    expect($heroConversion[0])->toBeLessThanOrEqual(1280);
    expect(filesize($heroMedia->getPath('hero')))->toBeLessThan(filesize($heroMedia->getPath()));
    expect(Storage::disk('public')->allFiles())->toHaveCount(4);
});

test('about page receives the configured hero image', function () {
    Storage::fake('public');

    $siteSettings = SiteSetting::create(['farm_name' => 'Sirjanshil']);
    $siteSettings->addMedia(UploadedFile::fake()->image('hero.jpg', 2400, 1600))
        ->toMediaCollection('hero');

    $heroImage = $siteSettings->getFirstMedia('hero')->getAvailableUrl(['hero']);

    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/About')
            ->where('hero_image', $heroImage),
        );
});

test('about page handles a missing site setting', function () {
    $this->get(route('about'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/About')
            ->where('hero_image', null),
        );
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
