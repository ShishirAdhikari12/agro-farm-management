<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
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
    $user = User::factory()->create();
    $product = Product::factory()->create([
        'name' => 'Original product',
        'slug' => 'original-product',
        'status' => 'published',
        'published_at' => now(),
    ]);

    $this->actingAs($user)
        ->put(route('admin.products.update', $product), [
            'name' => 'Updated product',
            'slug' => 'updated-product',
            'availability_status' => 'limited',
            'status' => 'archived',
            'featured' => true,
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

    $this->delete(route('admin.products.destroy', $product))
        ->assertRedirect(route('admin.products.index'));

    $this->assertSoftDeleted('products', ['id' => $product->id]);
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

test('public visitors can view a published product', function () {
    $product = Product::factory()->create([
        'name' => 'Wildflower honey',
        'slug' => 'wildflower-honey',
    ]);

    $this->get(route('products.show', ['product' => $product->slug]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/products/Show')
            ->where('product.id', $product->id)
            ->where('product.name', 'Wildflower honey'),
        );
});

test('public visitors cannot view a draft product', function () {
    $product = Product::factory()->draft()->create();

    $this->get(route('products.show', ['product' => $product->slug]))
        ->assertNotFound();
});

test('product images are stored as optimized medium and thumbnail webp files', function () {
    Storage::fake('public');
    $user = User::factory()->create();
    $upload = UploadedFile::fake()->image('farm-produce.jpg', 2000, 1500);

    $this->actingAs($user)->post(route('admin.products.store'), [
        'name' => 'Seasonal produce',
        'slug' => 'seasonal-produce',
        'availability_status' => 'available',
        'status' => 'draft',
        'images' => [$upload],
    ])->assertRedirect(route('admin.products.index'));

    $image = ProductImage::query()->with('media')->firstOrFail();
    $media = $image->getFirstMedia('images');

    expect($media)->not->toBeNull();
    expect($media->mime_type)->toBe('image/webp');
    expect($media->file_name)->toBe('medium.webp');
    expect($media->hasGeneratedConversion('thumbnail'))->toBeTrue();
    expect(pathinfo($image->image_path, PATHINFO_EXTENSION))->toBe('webp');
    expect(filesize($media->getPath()))->toBeLessThan($upload->getSize());
    expect(getimagesize($media->getPath())[0])->toBeLessThanOrEqual(1600);
    expect(getimagesize($media->getPath('thumbnail'))[0])->toBe(320);
    expect(Storage::disk('public')->allFiles())->toHaveCount(2);
});
