<?php

use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\LivestockImage;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('public pages receive canonical metadata and organization structured data', function () {
    SiteSetting::query()->create([
        'farm_name' => 'Sirjanshil Agriculture & Livestock Farm',
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertSee('<title data-inertia="">Sirjanshil Agriculture &amp; Livestock Farm | Fresh Farm Products &amp; Agro Tourism</title>', false)
        ->assertSee('name="description" content="Discover fresh agricultural products, healthy livestock, and farm experiences at Sirjanshil Agriculture &amp; Livestock Farm."', false)
        ->assertSee('property="og:title" content="Sirjanshil Agriculture &amp; Livestock Farm | Fresh Farm Products &amp; Agro Tourism"', false)
        ->assertSee('property="og:description" content="Discover fresh agricultural products, healthy livestock, and farm experiences at Sirjanshil Agriculture &amp; Livestock Farm."', false)
        ->assertSee('property="og:type" content="website"', false)
        ->assertSee('property="og:url" content="'.route('home').'"', false)
        ->assertSee('property="og:site_name" content="Sirjanshil Agriculture &amp; Livestock Farm"', false)
        ->assertSee('property="og:image" content="'.asset('images/og-image.jpg').'"', false)
        ->assertSee('name="twitter:card" content="summary_large_image"', false)
        ->assertSee('name="twitter:title" content="Sirjanshil Agriculture &amp; Livestock Farm | Fresh Farm Products &amp; Agro Tourism"', false)
        ->assertSee('name="twitter:description" content="Discover fresh agricultural products, healthy livestock, and farm experiences at Sirjanshil Agriculture &amp; Livestock Farm."', false)
        ->assertSee('name="twitter:image" content="'.asset('images/og-image.jpg').'"', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Sirjanshil Agriculture & Livestock Farm | Fresh Farm Products & Agro Tourism')
            ->where('seo.description', 'Discover fresh agricultural products, healthy livestock, and farm experiences at Sirjanshil Agriculture & Livestock Farm.')
            ->where('seo.canonical_url', route('home'))
            ->where('seo.image_url', fn (string $url): bool => str_ends_with($url, '/images/og-image.jpg'))
            ->where('siteSettings.hero_image_srcset', fn (?string $srcset): bool => is_string($srcset)
                && str_contains($srcset, 'hero-small.webp 640w')
                && str_contains($srcset, 'hero.webp 1280w')),
        );

    $this->get(route('products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Products | Sirjanshil Agriculture & Livestock Farm')
            ->where('seo.canonical_url', route('products.index'))
            ->where('seo.structured_data.0.@type', 'Organization')
            ->where('seo.image_url', fn (string $url): bool => str_ends_with($url, '/images/og-image.jpg')),
        );
});

test('homepage organization schema includes configured contact, address, and social links', function () {
    SiteSetting::query()->create([
        'farm_name' => 'Sirjanshil Agriculture & Livestock Farm',
        'phone' => '+977-9800000000',
        'email' => 'hello@sirjanshil.example',
        'address' => 'Kathmandu, Nepal',
        'facebook' => 'https://facebook.com/sirjanshil',
        'instagram' => 'https://instagram.com/sirjanshil',
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Sirjanshil Agriculture & Livestock Farm | Fresh Farm Products & Agro Tourism')
            ->where('seo.description', 'Discover fresh agricultural products, healthy livestock, and farm experiences at Sirjanshil Agriculture & Livestock Farm.')
            ->where('seo.structured_data.0.name', 'Sirjanshil Agriculture & Livestock Farm')
            ->where('seo.structured_data.0.url', route('home'))
            ->where('seo.structured_data.0.address.streetAddress', 'Kathmandu, Nepal')
            ->where('seo.structured_data.0.contactPoint.0.telephone', '+977-9800000000')
            ->where('seo.structured_data.0.contactPoint.0.email', 'hello@sirjanshil.example')
            ->where('seo.structured_data.0.sameAs.0', 'https://facebook.com/sirjanshil')
            ->where('seo.structured_data.0.sameAs.1', 'https://instagram.com/sirjanshil'),
        );
});

test('product metadata uses admin values and falls back to its content', function () {
    $customProduct = Product::factory()->create([
        'name' => 'Fresh Milk',
        'slug' => 'fresh-milk',
        'status' => 'published',
        'seo_title' => 'Farm Fresh Milk',
        'seo_description' => 'Daily fresh milk from our farm.',
        'seo_keywords' => 'milk, dairy, fresh',
    ]);

    $this->get(route('products.show', $customProduct->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Farm Fresh Milk | Sirjanshil')
            ->where('seo.description', 'Daily fresh milk from our farm.')
            ->where('seo.keywords', 'milk, dairy, fresh')
            ->where('seo.structured_data.1.@type', 'Product')
            ->where('seo.structured_data.1.name', 'Fresh Milk'),
        );

    $fallbackProduct = Product::factory()->create([
        'name' => 'Farm Eggs',
        'slug' => 'farm-eggs',
        'status' => 'published',
        'short_description' => 'Fresh eggs collected every morning.',
        'seo_title' => null,
        'seo_description' => null,
        'seo_keywords' => null,
    ]);

    $this->get(route('products.show', $fallbackProduct->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Farm Eggs | Sirjanshil')
            ->where('seo.description', 'Fresh eggs collected every morning.')
            ->where('seo.keywords', 'Farm Eggs, Sirjanshil, agriculture, livestock'),
        );
});

test('livestock metadata uses its SEO fields and first description fallback', function () {
    Storage::fake('public');

    $livestock = Livestock::factory()->create([
        'name' => 'Dairy Cow',
        'slug' => 'dairy-cow',
        'status' => 'published',
        'description' => 'A healthy dairy cow raised on our farm.',
        'seo_title' => 'Our Dairy Cow',
        'seo_description' => null,
        'seo_keywords' => 'cow, dairy',
    ]);
    $image = LivestockImage::factory()
        ->for($livestock)
        ->create()
        ->addMedia(UploadedFile::fake()->image('dairy-cow.jpg'))
        ->toMediaCollection('images');

    $this->get(route('livestock.show', $livestock->slug))
        ->assertOk()
        ->assertSee('property="og:title" content="Our Dairy Cow | Sirjanshil"', false)
        ->assertSee('property="og:image" content="'.$image->getUrl('large').'"', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Our Dairy Cow | Sirjanshil')
            ->where('seo.description', 'A healthy dairy cow raised on our farm.')
            ->where('seo.keywords', 'cow, dairy'),
        );
});

test('admin can save SEO metadata on products and livestock', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create();
    $livestock = Livestock::factory()->create();

    $this->actingAs($admin)
        ->put(route('admin.products.update', $product), [
            'name' => $product->name,
            'slug' => $product->slug,
            'availability_status' => 'available',
            'status' => 'published',
            'seo_title' => 'Product SEO title',
            'seo_description' => 'Product SEO description.',
            'seo_keywords' => 'product, farm',
        ])
        ->assertRedirect();

    $this->put(route('admin.livestock.update', $livestock), [
        'name' => $livestock->name,
        'slug' => $livestock->slug,
        'status' => 'published',
        'seo_title' => 'Livestock SEO title',
        'seo_description' => 'Livestock SEO description.',
        'seo_keywords' => 'livestock, farm',
    ])->assertRedirect();

    expect($product->fresh()->seo_keywords)->toBe('product, farm')
        ->and($livestock->fresh()->seo_keywords)->toBe('livestock, farm');
});

test('published articles expose article structured data and custom SEO fields can be saved', function () {
    Storage::fake('public');

    $post = BlogPost::factory()->published()->create([
        'title' => 'Spring Planting',
        'slug' => 'spring-planting',
        'excerpt' => 'Planting has started for the spring season.',
        'seo_title' => 'Spring Planting Guide',
        'seo_description' => 'Follow the first planting work of the season.',
        'seo_keywords' => 'spring, planting',
    ]);
    $contentImage = $post
        ->addMedia(UploadedFile::fake()->image('article-content.jpg', 1200, 800))
        ->toMediaCollection('content_images');

    $this->get(route('news.show', $post->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('seo.title', 'Spring Planting Guide | Sirjanshil')
            ->where('seo.description', 'Follow the first planting work of the season.')
            ->where('seo.og_type', 'article')
            ->where('seo.image_url', $contentImage->getUrl('large'))
            ->where('seo.structured_data.1.@type', 'Article')
            ->where('seo.structured_data.1.headline', 'Spring Planting'),
        );

    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->put(route('admin.news.update', $post), [
            'title' => 'Updated Spring Planting',
            'slug' => 'spring-planting',
            'excerpt' => 'Updated excerpt.',
            'content' => 'Updated article content.',
            'status' => 'published',
            'published_at' => '',
            'is_pinned' => false,
            'author_name' => '',
            'external_links' => [],
            'featured_image_upload_id' => null,
            'seo_title' => 'Updated planting title',
            'seo_description' => 'Updated planting description.',
            'seo_keywords' => 'updated, planting',
        ])
        ->assertRedirect();

    expect($post->fresh())
        ->seo_title->toBe('Updated planting title')
        ->seo_description->toBe('Updated planting description.')
        ->seo_keywords->toBe('updated, planting');
});

test('sitemap only lists public published content and robots blocks admin', function () {
    $publishedProduct = Product::factory()->create([
        'slug' => 'public-product',
        'status' => 'published',
    ]);
    Product::factory()->draft()->create(['slug' => 'draft-product']);

    $publishedLivestock = Livestock::factory()->create([
        'slug' => 'public-livestock',
        'status' => 'published',
    ]);
    Livestock::factory()->draft()->create(['slug' => 'draft-livestock']);

    $publishedPost = BlogPost::factory()->published()->create([
        'slug' => 'public-news',
    ]);
    BlogPost::factory()->create(['slug' => 'draft-news']);

    $sitemap = $this->get(route('seo.sitemap'))
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml; charset=UTF-8');

    expect($sitemap->getContent())
        ->toStartWith('<urlset')
        ->toContain(route('products.show', $publishedProduct->slug))
        ->toContain(route('livestock.show', $publishedLivestock->slug))
        ->toContain(route('news.show', $publishedPost->slug))
        ->not->toContain('draft-product')
        ->not->toContain('draft-livestock')
        ->not->toContain('draft-news');
    expect(simplexml_load_string($sitemap->getContent()))->not->toBeFalse();

    $this->get(route('seo.robots'))
        ->assertOk()
        ->assertSeeText('Allow: /')
        ->assertSeeText('Disallow: /admin')
        ->assertSeeText(route('seo.sitemap'));
});
