<?php

use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('public search finds partial case-insensitive matches across published content', function () {
    Storage::fake('public');

    $product = Product::factory()->create([
        'name' => 'Harvest Tomatoes',
        'status' => 'published',
    ]);
    $image = ProductImage::factory()->for($product)->create();
    $image->addMedia(UploadedFile::fake()->image('tomatoes.jpg'))
        ->toMediaCollection('images');
    $thumbnailUrl = $image->getFirstMedia('images')->getUrl('thumbnail');

    $animal = Livestock::factory()->create([
        'description' => 'Raised for the fall HARVEST.',
        'status' => 'published',
    ]);
    $post = BlogPost::factory()->published()->create([
        'title' => 'Seasonal growing guide',
        'content' => 'Our harvest begins in September.',
    ]);

    Product::factory()->draft()->create(['name' => 'Harvest draft']);
    Livestock::factory()->draft()->create([
        'description' => 'Harvest information for admin only.',
    ]);
    BlogPost::factory()->create([
        'title' => 'Draft harvest update',
        'content' => 'Harvest details.',
    ]);

    $this->get(route('search.index', ['q' => 'hArVeSt']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Search')
            ->where('q', 'hArVeSt')
            ->where('total_results', 3)
            ->has('products.data', 1)
            ->where('products.data.0.id', $product->id)
            ->where('products.data.0.url', route('products.show', $product->slug))
            ->where('products.data.0.thumbnail_url', $thumbnailUrl)
            ->has('livestock.data', 1)
            ->where('livestock.data.0.id', $animal->id)
            ->has('news.data', 1)
            ->where('news.data.0.id', $post->id),
        );
});

test('public search paginates each result group and retains the keyword', function () {
    Product::factory()->count(7)->create([
        'name' => 'Tomato crop',
        'status' => 'published',
    ]);

    $this->get(route('search.index', ['q' => 'tomato']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('total_results', 7)
            ->where('products.total', 7)
            ->has('products.data', 6)
            ->where('products.links', fn (Collection $links): bool => $links
                ->contains(fn (array $link): bool => str_contains(
                    $link['url'] ?? '',
                    'products_page=2',
                ) && str_contains($link['url'] ?? '', 'q=tomato'))),
        );
});

test('search with an empty query shows the prompt without returning catalog data', function () {
    $this->get(route('search.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Search')
            ->where('q', '')
            ->where('total_results', 0)
            ->where('products', null)
            ->where('livestock', null)
            ->where('news', null),
        );
});

test('search rejects an excessively long query', function () {
    $this->get(route('search.index', ['q' => str_repeat('a', 101)]))
        ->assertRedirect()
        ->assertSessionHasErrors('q');
});
