<?php

use App\Models\BlogPost;
use App\Models\Category;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can create a product and generate its slug from the name', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.products.store'), [
        'name' => 'Fresh Carrots',
        'category_id' => $category->id,
        'short_description' => 'Picked this morning.',
        'availability_status' => 'available',
        'status' => 'published',
        'currency' => 'NPR',
    ]);

    $response->assertRedirect(route('admin.products.index'));
    $this->assertDatabaseHas('products', [
        'name' => 'Fresh Carrots',
        'slug' => 'fresh-carrots',
        'category_id' => $category->id,
        'status' => 'published',
    ]);
});

test('admin product results can be searched and filtered by category and status', function () {
    $user = User::factory()->create();
    $vegetables = Category::factory()->create(['name' => 'Vegetables']);
    $honey = Category::factory()->create(['name' => 'Honey']);
    $matchingProduct = Product::factory()->for($vegetables)->create([
        'name' => 'Fresh carrots',
        'status' => 'published',
    ]);
    Product::factory()->for($vegetables)->draft()->create(['name' => 'Fresh beans']);
    Product::factory()->for($honey)->create(['name' => 'Fresh honey']);

    $this->actingAs($user)
        ->get(route('admin.products.index', [
            'search' => 'carrot',
            'category' => $vegetables->id,
            'status' => 'published',
            'sort' => 'name',
            'direction' => 'asc',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/Index')
            ->has('products.data', 1)
            ->where('products.data.0.id', $matchingProduct->id)
            ->where('products.data.0.name', 'Fresh carrots')
            ->where('filters.category', (string) $vegetables->id)
            ->where('filters.status', 'published'),
        );
});

test('admin product rows sort by their category name', function () {
    $user = User::factory()->create();
    $zucchini = Category::factory()->create(['name' => 'Zucchini']);
    $apples = Category::factory()->create(['name' => 'Apples']);
    $zucchiniProduct = Product::factory()->for($zucchini)->create(['name' => 'Zucchini']);
    $appleProduct = Product::factory()->for($apples)->create(['name' => 'Apples']);

    $this->actingAs($user)
        ->get(route('admin.products.index', ['sort' => 'category', 'direction' => 'asc']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/Index')
            ->where('products.data.0.id', $appleProduct->id)
            ->where('products.data.1.id', $zucchiniProduct->id),
        );
});

test('admin product results paginate twenty records at a time', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();
    Product::factory()->count(21)->for($category)->create();

    $this->actingAs($user)
        ->get(route('admin.products.index', ['page' => 2]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/Index')
            ->where('products.per_page', 20)
            ->where('products.total', 21)
            ->has('products.data', 1),
        );
});

test('admin can update and delete a product', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $imageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('product-parent-delete.jpg', 800, 600),
        'product',
    );
    $product = Product::factory()->create([
        'name' => 'Original product',
        'slug' => 'original-product',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $this->post(route('admin.products.update', $product), [
        'name' => 'Updated product',
        'slug' => 'updated-product',
        'availability_status' => 'limited',
        'status' => 'archived',
        'featured' => true,
        'image_uploads' => [$imageUploadId],
        'image_order' => ['upload:'.$imageUploadId],
        '_method' => 'put',
    ])
        ->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Updated product',
        'slug' => 'updated-product',
        'availability_status' => 'limited',
        'status' => 'archived',
        'featured' => true,
        'published_at' => null,
    ]);

    $image = ProductImage::query()->firstOrFail();
    $media = $image->getFirstMedia('images');

    $this->delete(route('admin.products.destroy', $product))
        ->assertRedirect(route('admin.products.index'));

    $this->assertSoftDeleted('products', ['id' => $product->id]);
    $this->assertDatabaseMissing('product_images', ['id' => $image->id]);
    $this->assertDatabaseMissing('media', ['id' => $media->id]);
    expect(Storage::disk('s3')->allFiles())->toBe([]);
});

test('public products show only published results matching search and category', function () {
    $vegetables = Category::factory()->create(['slug' => 'vegetables']);
    $honey = Category::factory()->create(['slug' => 'honey']);
    $carrots = Product::factory()->for($vegetables)->create([
        'name' => 'Fresh carrots',
        'status' => 'published',
    ]);
    Product::factory()->for($vegetables)->draft()->create(['name' => 'Carrot seedlings']);
    Product::factory()->for($honey)->create(['name' => 'Carrot flower honey']);

    $this->get(route('products.index', ['search' => 'carrot', 'category' => 'vegetables']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/products/Index')
            ->has('products.data', 1)
            ->where('products.data.0.id', $carrots->id)
            ->where('filters.category', 'vegetables'),
        );
});

test('homepage shows only published products marked as featured', function () {
    $featuredProduct = Product::factory()->create(['featured' => true]);
    Product::factory()->draft()->create(['featured' => true]);
    Product::factory()->create(['featured' => false]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Home')
            ->has('featuredProducts', 1)
            ->where('featuredProducts.0.id', $featuredProduct->id)
            ->where('featuredProducts.0.slug', $featuredProduct->slug),
        );
});

test('homepage previews are limited and exclude inactive or unpublished content', function () {
    Storage::fake('public');
    $featuredProducts = Product::factory()
        ->count(4)
        ->create(['featured' => true]);
    $featuredLivestock = Livestock::factory()
        ->count(4)
        ->create(['featured' => true]);
    BlogPost::factory()->published()->create([
        'title' => 'Older farm update',
        'published_at' => now()->subDays(2),
    ]);
    $latestPost = BlogPost::factory()->published()->create([
        'title' => 'Latest farm update',
        'published_at' => now(),
    ]);
    BlogPost::factory()->create([
        'title' => 'Private draft',
    ]);
    Faq::factory()->count(4)->create();
    Faq::factory()->inactive()->create(['question' => 'Inactive question']);
    Testimonial::factory()->count(4)->create();
    Testimonial::factory()->inactive()->create(['customer_name' => 'Hidden visitor']);

    $publicProduct = Product::factory()->create(['name' => 'Public gallery source']);
    $draftProduct = Product::factory()->draft()->create(['name' => 'Draft gallery source']);
    $publicMedia = ProductImage::factory()
        ->for($publicProduct)
        ->create()
        ->addMedia(UploadedFile::fake()->image('gallery-product.jpg', 800, 600))
        ->toMediaCollection('images');
    $draftMedia = ProductImage::factory()
        ->for($draftProduct)
        ->create()
        ->addMedia(UploadedFile::fake()->image('draft-gallery-product.jpg', 800, 600))
        ->toMediaCollection('images');
    $publicGalleryItem = GalleryItem::factory()->create([
        'title' => 'Published source image',
        'source_type' => 'product',
        'source_id' => $publicProduct->id,
        'source_media_id' => $publicMedia->id,
    ]);
    GalleryItem::factory()->create([
        'title' => 'Draft source image',
        'source_type' => 'product',
        'source_id' => $draftProduct->id,
        'source_media_id' => $draftMedia->id,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Home')
            ->has('featuredProducts', 3)
            ->where('featuredProducts.0.id', $featuredProducts->last()->id)
            ->has('featuredLivestock', 3)
            ->where('featuredLivestock.0.id', $featuredLivestock->last()->id)
            ->has('latestNews', 2)
            ->where('latestNews.0.id', $latestPost->id)
            ->where('latestNews.0.title', 'Latest farm update')
            ->has('galleryPreview', 1)
            ->where('galleryPreview.0.id', $publicGalleryItem->id)
            ->where('galleryPreview.0.source_name', 'Public gallery source')
            ->has('faqs', 3)
            ->has('testimonials', 3),
        );
});

test('public visitors can view a published product', function () {
    Storage::fake('public');
    $product = Product::factory()->create([
        'name' => 'Wildflower honey',
        'slug' => 'wildflower-honey',
    ]);
    $image = ProductImage::factory()->for($product)->create();
    $media = $image->addMedia(UploadedFile::fake()->image('honey.jpg'))
        ->toMediaCollection('images');

    $this->get(route('products.show', ['product' => $product->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/products/Show')
            ->where('product.id', $product->id)
            ->where('product.name', 'Wildflower honey')
            ->where('product.images.0.src', $media->getUrl('large'))
            ->where('product.images.0.srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $media->getUrl('small').' 400w',
            )),
        );
});

test('public visitors cannot view a draft product', function () {
    $product = Product::factory()->draft()->create();

    $this->get(route('products.show', ['product' => $product->slug]))
        ->assertNotFound();
});

test('product images are stored as optimized medium and thumbnail webp files', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $uploads = [
        UploadedFile::fake()->image('farm-produce-first.jpg', 2000, 1500),
        UploadedFile::fake()->image('farm-produce-second.jpg', 2000, 1500),
    ];
    $uploadIds = array_map(
        fn (UploadedFile $upload): string => stageImageForTest($this, $upload, 'product'),
        $uploads,
    );

    $this->post(route('admin.products.store'), [
        'name' => 'Seasonal produce',
        'slug' => 'seasonal-produce',
        'availability_status' => 'available',
        'status' => 'draft',
        'image_uploads' => $uploadIds,
    ])->assertRedirect(route('admin.products.index'));

    $images = ProductImage::query()->with('media')->get();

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
    expect(implode(' ', $storedFiles))->not->toContain('farm-produce-first');
    expect(implode(' ', $storedFiles))->not->toContain('farm-produce-second');
});

test('admin can reorder product images and update catalog thumbnails', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $this->actingAs($user);
    $product = Product::factory()->create([
        'featured' => true,
        'status' => 'published',
    ]);
    $uploads = [
        UploadedFile::fake()->image('product-first.jpg', 800, 600),
        UploadedFile::fake()->image('product-second.jpg', 1200, 900),
    ];
    $uploadIds = array_map(
        fn (UploadedFile $upload): string => stageImageForTest($this, $upload, 'product'),
        $uploads,
    );

    $this->post(route('admin.products.update', $product), [
        'name' => $product->name,
        'slug' => $product->slug,
        'availability_status' => $product->availability_status,
        'featured' => true,
        'status' => $product->status,
        'image_uploads' => $uploadIds,
        'image_order' => ['upload:'.$uploadIds[1], 'upload:'.$uploadIds[0]],
        '_method' => 'put',
    ])->assertRedirect(route('admin.products.index'));

    $images = $product->images()->with('media')->get();
    $firstImage = $images->firstOrFail();
    $secondImage = $images->last();
    expect(getimagesize($firstImage->getFirstMedia('images')->getPath()))
        ->toMatchArray([0 => 1200, 1 => 900]);
    $expectedImage = $secondImage->getFirstMedia('images')->getUrl('small');
    $expectedThumbnail = $secondImage->getFirstMedia('images')->getUrl('thumbnail');

    $this->post(route('admin.products.update', $product), [
        'name' => $product->name,
        'slug' => $product->slug,
        'availability_status' => $product->availability_status,
        'featured' => true,
        'status' => $product->status,
        'image_order' => [
            'existing:'.$secondImage->id,
            'existing:'.$firstImage->id,
        ],
        '_method' => 'put',
    ])->assertRedirect(route('admin.products.index'));

    $this->get(route('products.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.image', $expectedImage)
            ->where('products.data.0.image_srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $secondImage->getFirstMedia('images')->getUrl('large').' 1200w',
            )),
        );

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('featuredProducts.0.image', $expectedImage)
            ->where('featuredProducts.0.image_srcset', fn (string $srcset): bool => str_contains(
                $srcset,
                $secondImage->getFirstMedia('images')->getUrl('medium').' 800w',
            )),
        );

    $this->actingAs($user)
        ->get(route('admin.products.index'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.thumbnail', $expectedThumbnail),
        );
});

test('admin can completely delete a product image', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $user = User::factory()->create();
    $product = Product::factory()->create();
    $this->actingAs($user);
    $imageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('product-image.jpg', 800, 600),
        'product',
    );

    $this->post(route('admin.products.update', $product), [
        'name' => $product->name,
        'slug' => $product->slug,
        'availability_status' => $product->availability_status,
        'status' => $product->status,
        'image_uploads' => [$imageUploadId],
        'image_order' => ['upload:'.$imageUploadId],
        '_method' => 'put',
    ])->assertRedirect(route('admin.products.index'));

    $image = ProductImage::query()->firstOrFail();
    $media = $image->getFirstMedia('images');

    $this->from(route('admin.products.edit', $product))
        ->delete(route('admin.products.images.destroy', [
            'product' => $product,
            'image' => $image,
        ]))
        ->assertRedirect(route('admin.products.edit', $product));

    $this->assertDatabaseMissing('product_images', ['id' => $image->id]);
    $this->assertDatabaseMissing('media', ['id' => $media->id]);
    expect(Storage::disk('s3')->allFiles())->toBe([]);
});
