<?php

use App\Jobs\ProcessTemporaryImageUpload;
use App\Jobs\PruneTemporaryImageUpload;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\TemporaryImageUpload;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

test('image processing is queued and only optimized webp data is staged in s3', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $response = $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'gallery',
            'image' => UploadedFile::fake()->image('farm-landscape.jpg', 1800, 1200),
        ])
        ->assertAccepted();

    $uploadId = $response->json('id');
    $upload = TemporaryImageUpload::query()->findOrFail($uploadId);

    Queue::assertPushedOn('image-processing', ProcessTemporaryImageUpload::class);
    expect($upload->status)->toBe('processing')
        ->and(Storage::disk('local')->exists($upload->source_path))->toBeTrue()
        ->and(Storage::disk('s3')->allFiles())->toBe([]);

    (new ProcessTemporaryImageUpload($upload->id))->handle();

    $upload->refresh();
    $optimizedPath = 'temporary-image-uploads/'.$upload->id.'/optimized.webp';
    $optimizedContents = Storage::disk('s3')->get($optimizedPath);

    expect($upload->status)->toBe('ready')
        ->and($upload->processed_disk)->toBe('s3')
        ->and($upload->processed_path)->toBe($optimizedPath)
        ->and(getimagesizefromstring($optimizedContents))->toMatchArray([0 => 1200, 1 => 800]);

    Storage::disk('local')->assertMissing($upload->source_path);
    expect(Storage::disk('s3')->allFiles())->toBe([$optimizedPath]);
});

test('local image processing jobs use a queue isolated from remote workers', function () {
    app()->detectEnvironment(fn (): string => 'local');
    $this->withoutMiddleware(PreventRequestForgery::class);
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'gallery',
            'image' => UploadedFile::fake()->image('local-photo.jpg'),
        ])
        ->assertAccepted();

    Queue::assertPushedOn('image-processing-local', ProcessTemporaryImageUpload::class);
    Queue::assertPushedOn('image-processing-local', PruneTemporaryImageUpload::class);
});

test('a product image is attached after processing without saving the product form', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $product = Product::factory()->create();
    $response = $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'product',
            'target_id' => $product->id,
            'image' => UploadedFile::fake()->image('product-photo.jpg', 1600, 1200),
        ])
        ->assertAccepted();

    $upload = TemporaryImageUpload::query()->findOrFail($response->json('id'));
    (new ProcessTemporaryImageUpload($upload->id))->handle();

    $upload->refresh();
    $image = $product->images()->firstOrFail();

    expect($upload->status)->toBe('ready')
        ->and($upload->target_image_id)->toBe($image->id)
        ->and($upload->consumed_at)->not->toBeNull()
        ->and($upload->result_url)->toBeString()
        ->and($image->getFirstMedia('images'))->not->toBeNull();

    $this->actingAs($user)
        ->getJson(route('admin.image-uploads.show', $upload))
        ->assertOk()
        ->assertJson([
            'status' => 'ready',
            'attached_image_id' => $image->id,
            'url' => $upload->result_url,
        ]);
});

test('a late queue failure does not mark an attached product image as failed', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $product = Product::factory()->create();
    $response = $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'product',
            'target_id' => $product->id,
            'image' => UploadedFile::fake()->image('product-photo.jpg'),
        ])
        ->assertAccepted();

    $upload = TemporaryImageUpload::query()->findOrFail($response->json('id'));
    $job = new ProcessTemporaryImageUpload($upload->id);
    $job->handle();
    $job->failed(new RuntimeException('Cleanup failed after attachment.'));

    expect($upload->refresh()->status)->toBe('ready')
        ->and($product->images()->count())->toBe(1);
});

test('a livestock image is attached after processing without saving the livestock form', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $livestock = Livestock::factory()->create();
    $response = $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'livestock',
            'target_id' => $livestock->id,
            'image' => UploadedFile::fake()->image('livestock-photo.jpg', 1600, 1200),
        ])
        ->assertAccepted();

    $upload = TemporaryImageUpload::query()->findOrFail($response->json('id'));
    (new ProcessTemporaryImageUpload($upload->id))->handle();

    $upload->refresh();
    $image = $livestock->images()->firstOrFail();

    expect($upload->status)->toBe('ready')
        ->and($upload->target_image_id)->toBe($image->id)
        ->and($upload->consumed_at)->not->toBeNull()
        ->and($upload->result_url)->toBeString()
        ->and($image->getFirstMedia('images'))->not->toBeNull();
});

test('deleting all product images also cancels processing uploads', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $product = Product::factory()->create();
    $image = $product->images()->create([
        'image_path' => '',
        'sort_order' => 0,
    ]);
    $image->addMedia(UploadedFile::fake()->image('saved-product.jpg'))
        ->toMediaCollection('images');

    $sourcePath = UploadedFile::fake()
        ->image('pending-product.jpg')
        ->storeAs('temporary-image-uploads/pending', 'original', 'local');
    $upload = TemporaryImageUpload::query()->create([
        'id' => (string) Str::uuid(),
        'user_id' => $user->id,
        'purpose' => 'product',
        'target_type' => 'product',
        'target_id' => $product->id,
        'original_name' => 'pending-product.jpg',
        'source_path' => $sourcePath,
        'status' => 'processing',
        'expires_at' => now()->addDay(),
    ]);

    $this->actingAs($user)
        ->from(route('admin.products.edit', $product))
        ->delete(route('admin.products.images.destroy-all', $product))
        ->assertRedirect(route('admin.products.edit', $product));

    (new ProcessTemporaryImageUpload($upload->id))->handle();

    expect($product->images()->count())->toBe(0)
        ->and(TemporaryImageUpload::query()->whereKey($upload->id)->exists())->toBeFalse()
        ->and(Storage::disk('local')->allFiles())->toBe([])
        ->and(Storage::disk('s3')->allFiles())->toBe([]);
});

test('deleting all livestock images also cancels processing uploads', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $livestock = Livestock::factory()->create();
    $image = $livestock->images()->create([
        'image_path' => '',
        'alt_text' => $livestock->name,
        'sort_order' => 0,
    ]);
    $image->addMedia(UploadedFile::fake()->image('saved-livestock.jpg'))
        ->toMediaCollection('images');

    $sourcePath = UploadedFile::fake()
        ->image('pending-livestock.jpg')
        ->storeAs('temporary-image-uploads/pending', 'original', 'local');
    $upload = TemporaryImageUpload::query()->create([
        'id' => (string) Str::uuid(),
        'user_id' => $user->id,
        'purpose' => 'livestock',
        'target_type' => 'livestock',
        'target_id' => $livestock->id,
        'original_name' => 'pending-livestock.jpg',
        'source_path' => $sourcePath,
        'status' => 'processing',
        'expires_at' => now()->addDay(),
    ]);

    $this->actingAs($user)
        ->from(route('admin.livestock.edit', $livestock))
        ->delete(route('admin.livestock.images.destroy-all', $livestock))
        ->assertRedirect(route('admin.livestock.edit', $livestock));

    (new ProcessTemporaryImageUpload($upload->id))->handle();

    expect($livestock->images()->count())->toBe(0)
        ->and(TemporaryImageUpload::query()->whereKey($upload->id)->exists())->toBeFalse()
        ->and(Storage::disk('local')->allFiles())->toBe([])
        ->and(Storage::disk('s3')->allFiles())->toBe([]);
});
