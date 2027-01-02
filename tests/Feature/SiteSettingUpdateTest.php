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
            'business_hours' => "Sunday-Friday: 9 AM-5 PM\nSaturday: Closed",
            'map_embed_url' => 'https://www.google.com/maps/embed?pb=location',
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
    expect($settings->business_hours)->toBe("Sunday-Friday: 9 AM-5 PM\nSaturday: Closed");
    expect($settings->map_embed_url)->toBe('https://www.google.com/maps/embed?pb=location');
});

test('site settings reject map URLs outside Google Maps embeds', function () {
    $user = User::factory()->create();

    $this
        ->actingAs($user)
        ->from(route('admin.siteSettingsRoutes.edit'))
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            'map_embed_url' => 'https://example.com/iframe',
        ])
        ->assertRedirect(route('admin.siteSettingsRoutes.edit'))
        ->assertSessionHasErrors(['map_embed_url']);

    expect(SiteSetting::query()->exists())->toBeFalse();
});

test('image sources default to the public folder and can be switched to the database', function () {
    $user = User::factory()->create();
    $settings = SiteSetting::create(['farm_name' => 'Sirjanshil']);

    expect($settings->use_database_logo)->toBeFalse();
    expect($settings->use_database_favicon)->toBeFalse();
    expect($settings->use_database_hero)->toBeFalse();

    $this
        ->actingAs($user)
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            'use_database_logo' => true,
            'use_database_favicon' => true,
            'use_database_hero' => true,
        ])
        ->assertSessionHasNoErrors();

    $settings->refresh();

    expect($settings->use_database_logo)->toBeTrue();
    expect($settings->use_database_favicon)->toBeTrue();
    expect($settings->use_database_hero)->toBeTrue();

    $this
        ->actingAs($user)
        ->get(route('admin.siteSettingsRoutes.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('siteSettings.use_database_logo', true)
            ->where('siteSettings.use_database_favicon', true)
            ->where('siteSettings.use_database_hero', true),
        );
});

test('public image source uses favicon and logo extension priorities', function () {
    $previousPublicPath = app()->publicPath();
    $temporaryPublicPath = sys_get_temp_dir().DIRECTORY_SEPARATOR.'site-assets-'.bin2hex(random_bytes(6));
    mkdir($temporaryPublicPath);
    app()->usePublicPath($temporaryPublicPath);

    try {
        $image = UploadedFile::fake()->image('source.png');
        $imageContents = file_get_contents($image->getPathname());

        foreach ([
            'favicon.ico',
            'favicon.svg',
            'logo.svg',
            'logo.png',
            'hero.jpg',
        ] as $filename) {
            file_put_contents($temporaryPublicPath.DIRECTORY_SEPARATOR.$filename, $imageContents);
        }

        $settings = new SiteSetting([
            'farm_name' => 'Sirjanshil',
            'use_database_logo' => null,
            'use_database_favicon' => null,
            'use_database_hero' => null,
        ]);

        expect($settings->faviconUrl())->toBe(asset('favicon.ico'));
        expect($settings->logoUrl())->toBe(asset('logo.svg'));
        expect($settings->heroImageUrl())->toBe(asset('hero.jpg'));
    } finally {
        app()->usePublicPath($previousPublicPath);

        foreach (glob($temporaryPublicPath.DIRECTORY_SEPARATOR.'*') ?: [] as $file) {
            unlink($file);
        }

        rmdir($temporaryPublicPath);
    }
});

test('only optimized webp files are stored for uploaded site images', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Storage::fake('public');

    $user = User::factory()->create();
    $this->actingAs($user);
    $uploads = [
        'logo' => UploadedFile::fake()->image('logo.jpg', 1000, 1000),
        'favicon' => UploadedFile::fake()->image('favicon.png', 256, 256),
        'hero_image' => UploadedFile::fake()->image('hero.jpg', 2400, 1600),
    ];
    $uploadIds = [
        'logo_upload_id' => stageImageForTest($this, $uploads['logo'], 'site-logo'),
        'favicon_upload_id' => stageImageForTest($this, $uploads['favicon'], 'site-favicon'),
        'hero_image_upload_id' => stageImageForTest($this, $uploads['hero_image'], 'site-hero'),
    ];

    $this
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            'use_database_logo' => true,
            'use_database_favicon' => true,
            'use_database_hero' => true,
            ...$uploadIds,
        ])
        ->assertSessionHasNoErrors();

    $settings = SiteSetting::query()->firstOrFail();

    expect($settings->use_database_logo)->toBeTrue();
    expect($settings->use_database_favicon)->toBeTrue();
    expect($settings->use_database_hero)->toBeTrue();

    foreach ([
        'logo' => ['logo', 500],
        'favicon' => ['favicon', 64],
        'hero_image' => ['hero', 1280],
    ] as $attribute => [$filename, $maxWidth]) {
        $relativePath = $settings->getAttribute($attribute);
        $optimizedImage = getimagesizefromstring(Storage::disk('public')->get($relativePath));

        expect($relativePath)->toBe('site-settings/'.$filename.'.webp');
        expect($optimizedImage['mime'])->toBe('image/webp');
        expect($optimizedImage[0])->toBeLessThanOrEqual($maxWidth);
        expect(Storage::disk('public')->size($relativePath))->toBeLessThan($uploads[$attribute]->getSize());
    }

    $responsiveHero = getimagesizefromstring(Storage::disk('public')->get('site-settings/hero-small.webp'));

    expect($responsiveHero['mime'])->toBe('image/webp');
    expect($responsiveHero[0])->toBeLessThanOrEqual(640);
    expect($settings->heroImageSrcset())
        ->toContain(Storage::disk('public')->url('site-settings/hero-small.webp').' 640w')
        ->toContain(Storage::disk('public')->url('site-settings/hero.webp').' 1280w');
    expect(Storage::disk('public')->allFiles())->toHaveCount(4);
});

test('svg logo favicon and hero uploads are stored without raster conversion', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Storage::fake('public');

    $user = User::factory()->create();
    $svgContents = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1"/></svg>';

    $this->actingAs($user);
    $uploadIds = [
        'logo_upload_id' => stageImageForTest(
            $this,
            UploadedFile::fake()->createWithContent('logo.svg', $svgContents),
            'site-logo',
        ),
        'favicon_upload_id' => stageImageForTest(
            $this,
            UploadedFile::fake()->createWithContent('favicon.svg', $svgContents),
            'site-favicon',
        ),
        'hero_image_upload_id' => stageImageForTest(
            $this,
            UploadedFile::fake()->createWithContent('hero.svg', $svgContents),
            'site-hero',
        ),
    ];

    $this
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            ...$uploadIds,
        ])
        ->assertSessionHasNoErrors();

    $settings = SiteSetting::query()->firstOrFail();

    foreach ([
        'logo' => 'logo',
        'favicon' => 'favicon',
        'hero_image' => 'hero',
    ] as $attribute => $filename) {
        $relativePath = $settings->getAttribute($attribute);

        expect($relativePath)->toBe('site-settings/'.$filename.'.svg');
        expect(Storage::disk('public')->get($relativePath))->toBe($svgContents);
    }

    expect($settings->logoUrl(true))->toBe(Storage::disk('public')->url('site-settings/logo.svg'));
    expect($settings->faviconUrl(true))->toBe(Storage::disk('public')->url('site-settings/favicon.svg'));
    expect($settings->heroImageUrl(true))->toBe(Storage::disk('public')->url('site-settings/hero.svg'));
    expect(Storage::disk('public')->allFiles())->toHaveCount(3);
});

test('ico favicons are stored without raster conversion', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Storage::fake('public');

    $user = User::factory()->create();
    $this->actingAs($user);
    $faviconUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->create('favicon.ico', 1, 'image/vnd.microsoft.icon'),
        'site-favicon',
    );

    $this
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Sirjanshil',
            'favicon_upload_id' => $faviconUploadId,
        ])
        ->assertSessionHasNoErrors();

    $settings = SiteSetting::query()->firstOrFail();
    $faviconPath = $settings->favicon;

    expect($faviconPath)->toBe('site-settings/favicon.ico');
    expect(Storage::disk('public')->exists($faviconPath))->toBeTrue();
    expect($settings->faviconUrl(true))->toBe(Storage::disk('public')->url($faviconPath));
    expect(Storage::disk('public')->allFiles())->toHaveCount(1);
});

test('about page receives the configured hero image', function () {
    Storage::fake('public');

    $siteSettings = SiteSetting::create([
        'farm_name' => 'Sirjanshil',
        'use_database_hero' => true,
    ]);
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
            ->where(
                'hero_image',
                is_file(public_path('hero.webp')) ? asset('hero.webp') : null,
            ),
        );
});

test('example', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
});
