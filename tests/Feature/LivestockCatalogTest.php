<?php

use App\Models\Livestock;
use App\Models\LivestockCategory;
use App\Models\LivestockImage;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can create livestock and generate its slug from the name', function () {
    $user = User::factory()->create();
    $category = LivestockCategory::factory()->create();

    $this->actingAs($user)
        ->post(route('admin.livestock.store'), [
            'name' => 'Khari goat K-014',
            'livestock_category_id' => $category->id,
            'breed' => 'Khari',
            'gender' => 'female',
            'age' => '18 months',
            'status' => 'published',
        ])
        ->assertRedirect(route('admin.livestock.index'));

    $this->assertDatabaseHas('livestocks', [
        'name' => 'Khari goat K-014',
        'slug' => 'khari-goat-k-014',
        'livestock_category_id' => $category->id,
        'gender' => 'female',
        'status' => 'published',
    ]);
});

test('admin livestock can be searched and filtered by category and status', function () {
    $user = User::factory()->create();
    $goats = LivestockCategory::factory()->create(['name' => 'Goats']);
    $cattle = LivestockCategory::factory()->create(['name' => 'Cattle']);
    $matchingAnimal = Livestock::factory()->for($goats, 'category')->create([
        'name' => 'Khari goat K-014',
        'status' => 'published',
    ]);
    Livestock::factory()->for($goats, 'category')->draft()->create(['name' => 'Khari goat K-015']);
    Livestock::factory()->for($cattle, 'category')->create(['name' => 'Jersey cow']);

    $this->actingAs($user)
        ->get(route('admin.livestock.index', [
            'search' => 'Khari',
            'category' => $goats->id,
            'status' => 'published',
            'sort' => 'name',
            'direction' => 'asc',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/livestock/Index')
            ->has('livestock.data', 1)
            ->where('livestock.data.0.id', $matchingAnimal->id)
            ->where('livestock.data.0.name', 'Khari goat K-014')
            ->where('filters.category', (string) $goats->id)
            ->where('filters.status', 'published'),
        );
});

test('admin can update and soft delete livestock', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $imageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('livestock-parent-delete.jpg', 800, 600),
        'livestock',
    );
    $animal = Livestock::factory()->create([
        'name' => 'Old name',
        'slug' => 'old-name',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $this->post(route('admin.livestock.update', $animal), [
        'name' => 'Updated animal',
        'slug' => 'updated-animal',
        'gender' => 'male',
        'status' => 'archived',
        'featured' => true,
        'image_uploads' => [$imageUploadId],
        'image_order' => ['upload:'.$imageUploadId],
        '_method' => 'put',
    ])
        ->assertRedirect(route('admin.livestock.index'));

    $this->assertDatabaseHas('livestocks', [
        'id' => $animal->id,
        'name' => 'Updated animal',
        'slug' => 'updated-animal',
        'status' => 'archived',
        'featured' => true,
        'published_at' => null,
    ]);

    $image = LivestockImage::query()->firstOrFail();
    $media = $image->getFirstMedia('images');

    $this->delete(route('admin.livestock.destroy', $animal))
        ->assertRedirect(route('admin.livestock.index'));

    $this->assertSoftDeleted('livestocks', ['id' => $animal->id]);
    $this->assertDatabaseMissing('livestock_images', ['id' => $image->id]);
    $this->assertDatabaseMissing('media', ['id' => $media->id]);
    expect(Storage::disk('s3')->allFiles())->toBe([]);
});

test('admin can create livestock categories and remove them without orphaning category references', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('admin.livestock-categories.store'), [
            'name' => 'Dairy cattle',
            'sort_order' => 1,
        ])
        ->assertRedirect(route('admin.livestock-categories.index'));

    $category = LivestockCategory::query()->where('slug', 'dairy-cattle')->firstOrFail();
    $animal = Livestock::factory()->for($category, 'category')->create();

    $this->delete(route('admin.livestock-categories.destroy', $category))
        ->assertRedirect(route('admin.livestock-categories.index'));

    $this->assertSoftDeleted('livestock_categories', ['id' => $category->id]);
    $this->assertDatabaseHas('livestocks', [
        'id' => $animal->id,
        'livestock_category_id' => null,
    ]);
});

test('public livestock shows only published results matching search and category', function () {
    $goats = LivestockCategory::factory()->create(['slug' => 'goats']);
    $cattle = LivestockCategory::factory()->create(['slug' => 'cattle']);
    $matchingAnimal = Livestock::factory()->for($goats, 'category')->create([
        'name' => 'Khari goat',
        'status' => 'published',
    ]);
    Livestock::factory()->for($goats, 'category')->draft()->create(['name' => 'Khari draft']);
    Livestock::factory()->for($cattle, 'category')->create(['name' => 'Khari cow']);

    $this->get(route('livestock.index', ['search' => 'Khari', 'category' => 'goats']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/livestock/Index')
            ->has('livestock.data', 1)
            ->where('livestock.data.0.id', $matchingAnimal->id)
            ->where('filters.category', 'goats'),
        );
});

test('homepage shows only published livestock marked as featured', function () {
    $featuredAnimal = Livestock::factory()->create(['featured' => true]);
    Livestock::factory()->draft()->create(['featured' => true]);
    Livestock::factory()->create(['featured' => false]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Home')
            ->has('featuredLivestock', 1)
            ->where('featuredLivestock.0.id', $featuredAnimal->id)
            ->where('featuredLivestock.0.slug', $featuredAnimal->slug),
        );
});

test('public visitors can view published livestock but not drafts', function () {
    Storage::fake('public');
    $publishedAnimal = Livestock::factory()->create([
        'name' => 'Khari goat',
        'slug' => 'khari-goat',
    ]);
    $image = LivestockImage::factory()->for($publishedAnimal)->create();
    $media = $image->addMedia(UploadedFile::fake()->image('khari-goat.jpg'))
        ->toMediaCollection('images');
    $draftAnimal = Livestock::factory()->draft()->create();

    $this->get(route('livestock.show', $publishedAnimal->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/livestock/Show')
            ->where('livestock.id', $publishedAnimal->id)
            ->where('livestock.name', 'Khari goat')
            ->where('livestock.images.0.src', $media->getUrl('large'))
            ->where('livestock.images.0.srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $media->getUrl('small').' 400w',
            )),
        );

    $this->get(route('livestock.show', $draftAnimal->slug))
        ->assertNotFound();
});

test('livestock images are stored as optimized medium and thumbnail webp files', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $uploads = [
        UploadedFile::fake()->image('farm-livestock-first.jpg', 2000, 1500),
        UploadedFile::fake()->image('farm-livestock-second.jpg', 2000, 1500),
    ];
    $uploadIds = array_map(
        fn (UploadedFile $upload): string => stageImageForTest($this, $upload, 'livestock'),
        $uploads,
    );

    $this->post(route('admin.livestock.store'), [
        'name' => 'Seasonal livestock',
        'slug' => 'seasonal-livestock',
        'status' => 'draft',
        'image_uploads' => $uploadIds,
    ])
        ->assertRedirect(route('admin.livestock.index'));

    $images = LivestockImage::query()->with('media')->get();

    expect($images)->toHaveCount(2);
    foreach ($images as $index => $image) {
        $media = $image->getFirstMedia('images');

        expect($media)->not->toBeNull();
        expect($media->mime_type)->toBe('image/webp');
        expect($media->file_name)->toBe('medium.webp');
        foreach (['small', 'medium', 'large', 'thumbnail'] as $conversion) {
            expect($media->hasGeneratedConversion($conversion))->toBeTrue();
        }
        expect(pathinfo($image->image_path, PATHINFO_EXTENSION))->toBe('webp');
        expect(filesize($media->getPath()))->toBeLessThan($uploads[$index]->getSize());
        expect(getimagesize($media->getPath()))->toMatchArray([0 => 1600, 1 => 1200]);
        expect(getimagesize($media->getPath('thumbnail')))->toMatchArray([0 => 320, 1 => 240]);
    }

    $storedFiles = Storage::disk('s3')->allFiles();
    expect($storedFiles)->toHaveCount(10);
    expect(implode(' ', $storedFiles))->not->toContain('farm-livestock-first');
    expect(implode(' ', $storedFiles))->not->toContain('farm-livestock-second');

    $this->actingAs($user)
        ->get(route('admin.livestock.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('livestock.data.0.thumbnail', $images->first()->getFirstMedia('images')->getUrl('thumbnail')),
        );
});

test('admin can reorder livestock images and update catalog thumbnails', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $livestock = Livestock::factory()->create([
        'featured' => true,
        'status' => 'published',
    ]);
    $uploads = [
        UploadedFile::fake()->image('livestock-first.jpg', 800, 600),
        UploadedFile::fake()->image('livestock-second.jpg', 1200, 900),
    ];
    $uploadIds = array_map(
        fn (UploadedFile $upload): string => stageImageForTest($this, $upload, 'livestock'),
        $uploads,
    );

    $this->post(route('admin.livestock.update', $livestock), [
        'name' => $livestock->name,
        'slug' => $livestock->slug,
        'featured' => true,
        'status' => $livestock->status,
        'image_uploads' => $uploadIds,
        'image_order' => ['upload:'.$uploadIds[1], 'upload:'.$uploadIds[0]],
        '_method' => 'put',
    ])
        ->assertRedirect(route('admin.livestock.index'));

    $images = $livestock->images()->with('media')->get();
    $firstImage = $images->firstOrFail();
    $secondImage = $images->last();
    expect(getimagesize($firstImage->getFirstMedia('images')->getPath()))
        ->toMatchArray([0 => 1200, 1 => 900]);
    $expectedImage = $secondImage->getFirstMedia('images')->getUrl('small');
    $expectedThumbnail = $secondImage->getFirstMedia('images')->getUrl('thumbnail');

    $this->post(route('admin.livestock.update', $livestock), [
        'name' => $livestock->name,
        'slug' => $livestock->slug,
        'featured' => true,
        'status' => $livestock->status,
        'image_order' => [
            'existing:'.$secondImage->id,
            'existing:'.$firstImage->id,
        ],
        '_method' => 'put',
    ])->assertRedirect(route('admin.livestock.index'));

    $this->get(route('livestock.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('livestock.data.0.image', $expectedImage)
            ->where('livestock.data.0.image_srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $secondImage->getFirstMedia('images')->getUrl('large').' 1200w',
            )),
        );

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('featuredLivestock.0.image', $expectedImage)
            ->where('featuredLivestock.0.image_srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $secondImage->getFirstMedia('images')->getUrl('medium').' 800w',
            )),
        );

    $this->actingAs($user)
        ->get(route('admin.livestock.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('livestock.data.0.thumbnail', $expectedThumbnail),
        );
});

test('admin can completely delete a livestock image', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $livestock = Livestock::factory()->create();
    $this->actingAs($user);
    $imageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('livestock-image.jpg', 800, 600),
        'livestock',
    );

    $this->post(route('admin.livestock.update', $livestock), [
        'name' => $livestock->name,
        'slug' => $livestock->slug,
        'status' => $livestock->status,
        'image_uploads' => [$imageUploadId],
        'image_order' => ['upload:'.$imageUploadId],
        '_method' => 'put',
    ])
        ->assertRedirect(route('admin.livestock.index'));

    $image = LivestockImage::query()->firstOrFail();
    $media = $image->getFirstMedia('images');

    $this->from(route('admin.livestock.edit', $livestock))
        ->delete(route('admin.livestock.images.destroy', [
            'livestock' => $livestock,
            'image' => $image,
        ]))
        ->assertRedirect(route('admin.livestock.edit', $livestock));

    $this->assertDatabaseMissing('livestock_images', ['id' => $image->id]);
    $this->assertDatabaseMissing('media', ['id' => $media->id]);
    expect(Storage::disk('s3')->allFiles())->toBe([]);
});
