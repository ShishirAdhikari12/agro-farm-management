<?php

use App\Models\BlogPost;
use App\Models\GalleryItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use App\Services\ManageGalleryItems;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

function attachGalleryTestImage(ProductImage|BlogPost $owner, string $filename): Media
{
    $collection = $owner instanceof ProductImage ? 'images' : 'featured_image';

    return $owner
        ->addMedia(UploadedFile::fake()->image($filename, 1000, 800))
        ->toMediaCollection($collection);
}

test('admin can add existing published content images without copying their media', function () {
    Storage::fake('public');
    $admin = User::factory()->create();
    $product = Product::factory()->create(['name' => 'Organic tomatoes']);
    $productImage = ProductImage::factory()->for($product)->create();
    $media = attachGalleryTestImage($productImage, 'tomatoes.jpg');
    $mediaCount = Media::query()->count();

    $this->actingAs($admin)
        ->post(route('admin.gallery.sources.store'), [
            'source_type' => 'product',
            'media_ids' => [$media->id],
        ])
        ->assertRedirect(route('admin.gallery.index'));

    $galleryItem = GalleryItem::query()->firstOrFail();
    expect($galleryItem->source_type)->toBe('product')
        ->and($galleryItem->source_id)->toBe($product->id)
        ->and($galleryItem->source_media_id)->toBe($media->id)
        ->and($galleryItem->source)->toBeInstanceOf(Product::class)
        ->and(Media::query()->count())->toBe($mediaCount);
});

test('standalone gallery uploads keep only an optimized WebP image', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $admin = User::factory()->create();
    $this->actingAs($admin);
    $upload = UploadedFile::fake()->image('farm-landscape.jpg', 1800, 1200);
    $imageUploadId = stageImageForTest($this, $upload, 'gallery');

    $this->post(route('admin.gallery.uploads.store'), [
        'title' => 'Farm landscape',
        'description' => 'Morning at the farm.',
        'category' => 'Farm landscape',
        'image_upload_id' => $imageUploadId,
    ])
        ->assertRedirect();

    $galleryItem = GalleryItem::query()->firstOrFail();
    $media = $galleryItem->getFirstMedia('image');

    expect($media)->not->toBeNull()
        ->and($media->mime_type)->toBe('image/webp')
        ->and($media->file_name)->toBe('gallery-image.webp')
        ->and(getimagesize($media->getPath()))->toMatchArray([0 => 1200, 1 => 800]);

    $storedFiles = Storage::disk('s3')->allFiles();
    expect(implode(' ', $storedFiles))->not->toContain('farm-landscape.jpg');
    foreach ($storedFiles as $storedFile) {
        expect(pathinfo($storedFile, PATHINFO_EXTENSION))->toBe('webp');
    }
});

test('public gallery hides unpublished sources and shows related published images', function () {
    Storage::fake('public');
    $publishedProduct = Product::factory()->create([
        'name' => 'Organic tomatoes',
        'slug' => 'organic-tomatoes',
    ]);
    $firstImage = attachGalleryTestImage(
        ProductImage::factory()->for($publishedProduct)->create(),
        'tomatoes-first.jpg',
    );
    $secondImage = attachGalleryTestImage(
        ProductImage::factory()->for($publishedProduct)->create(),
        'tomatoes-second.jpg',
    );
    $manageGalleryItems = app(ManageGalleryItems::class);
    $manageGalleryItems->addSources('product', [$firstImage->id, $secondImage->id]);

    $draftProduct = Product::factory()->draft()->create();
    $draftImage = attachGalleryTestImage(
        ProductImage::factory()->for($draftProduct)->create(),
        'draft-tomatoes.jpg',
    );
    GalleryItem::factory()->create([
        'title' => 'Draft tomatoes',
        'source_type' => 'product',
        'source_id' => $draftProduct->id,
        'source_media_id' => $draftImage->id,
    ]);

    $this->get(route('gallery.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Gallery')
            ->has('items.data', 2)
            ->where('items.data.0.source_name', 'Organic tomatoes')
            ->has('items.data.0.related_images', 1)
            ->where('items.data.0.related_images.0.source_url', route('products.show', $publishedProduct->slug)),
        );
});

test('admin cannot pin a fourth gallery image and pinned order compacts after removal', function () {
    $admin = User::factory()->create();
    $pinnedItems = GalleryItem::factory()->count(3)->create();
    $extraItem = GalleryItem::factory()->create();

    foreach ($pinnedItems as $index => $item) {
        $this->actingAs($admin)
            ->put(route('admin.gallery.update', $item), [
                'title' => $item->title,
                'description' => $item->description,
                'category' => $item->category,
                'display_order' => $item->display_order,
                'is_pinned' => true,
                'pin_order' => $index + 1,
            ])
            ->assertRedirect(route('admin.gallery.index'));
    }

    $this->from(route('admin.gallery.edit', $extraItem))
        ->put(route('admin.gallery.update', $extraItem), [
            'title' => $extraItem->title,
            'description' => $extraItem->description,
            'category' => $extraItem->category,
            'display_order' => $extraItem->display_order,
            'is_pinned' => true,
            'pin_order' => 1,
        ])
        ->assertRedirect(route('admin.gallery.edit', $extraItem))
        ->assertSessionHasErrors([
            'is_pinned' => 'Maximum 3 pinned images allowed. Unpin another image first.',
        ]);

    app(ManageGalleryItems::class)->delete($pinnedItems[1]);

    expect(GalleryItem::query()->where('is_pinned', true)->orderBy('pin_order')->pluck('pin_order')->all())
        ->toBe([1, 2]);
});

test('removing a selected content image does not delete the source media', function () {
    Storage::fake('public');
    $admin = User::factory()->create();
    $product = Product::factory()->create();
    $media = attachGalleryTestImage(
        ProductImage::factory()->for($product)->create(),
        'tomatoes.jpg',
    );
    $galleryItem = GalleryItem::factory()->create([
        'source_type' => 'product',
        'source_id' => $product->id,
        'source_media_id' => $media->id,
    ]);

    $this->actingAs($admin)
        ->delete(route('admin.gallery.destroy', $galleryItem))
        ->assertRedirect(route('admin.gallery.index'));

    $this->assertDatabaseMissing('gallery_items', ['id' => $galleryItem->id]);
    $this->assertDatabaseHas('media', ['id' => $media->id]);
});

test('guests cannot access gallery management', function () {
    $this->get(route('admin.gallery.index'))
        ->assertRedirect(route('login'));
});
