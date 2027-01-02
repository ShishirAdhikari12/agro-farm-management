<?php

use App\Models\BlogPost;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function validBlogPostData(array $overrides = []): array
{
    return array_merge([
        'title' => 'A Farm Update',
        'slug' => 'a-farm-update',
        'excerpt' => 'A short update from the farm.',
        'content' => "## The latest\n\nFresh produce is ready.",
        'status' => 'published',
        'published_at' => '',
        'is_pinned' => false,
        'author_name' => '',
        'external_links' => [],
        'featured_image_upload_id' => null,
    ], $overrides);
}

test('admin can publish a post with an optimized WebP featured image', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $admin = User::factory()->create();
    $this->actingAs($admin);
    $featuredImageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('farm.jpg', 1600, 1000)->size(500),
        'news-featured',
    );

    $this->post(route('admin.news.store'), validBlogPostData([
        'featured_image_upload_id' => $featuredImageUploadId,
    ]))
        ->assertRedirect();

    $blogPost = BlogPost::query()->firstOrFail();
    $media = $blogPost->getFirstMedia('featured_image');

    expect($blogPost->status)->toBe(BlogPost::STATUS_PUBLISHED)
        ->and($blogPost->published_at)->not->toBeNull()
        ->and($media)->not->toBeNull()
        ->and($media->mime_type)->toBe('image/webp')
        ->and($media->file_name)->toBe('news-image.webp');

    Storage::disk('s3')->assertExists($media->getPathRelativeToRoot());
});

test('public news pages show only published posts and render safe article content', function () {
    $published = BlogPost::factory()->published()->create([
        'title' => 'Harvest Update',
        'slug' => 'harvest-update',
        'content' => "## Harvest\n\n**Fresh produce** is ready.\n\n<script>alert('unsafe')</script>",
    ]);
    $olderPinned = BlogPost::factory()->published()->pinned()->create([
        'published_at' => now()->subDays(2),
        'pinned_at' => now()->subDay(),
    ]);
    $newerPinned = BlogPost::factory()->published()->pinned()->create([
        'published_at' => now()->subDay(),
        'pinned_at' => now(),
    ]);
    BlogPost::factory()->create([
        'title' => 'Private Draft',
        'slug' => 'private-draft',
    ]);

    $this->get(route('news.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/news/Index')
            ->has('pinnedPosts', 2)
            ->where('pinnedPosts.0.id', $newerPinned->id)
            ->where('pinnedPosts.1.id', $olderPinned->id)
            ->has('posts.data', 1)
            ->where('posts.data.0.id', $published->id),
        );

    $this->get(route('news.show', $published->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/news/Show')
            ->where('post.title', 'Harvest Update')
            ->where('post.content_html', fn (string $html): bool => str_contains($html, '<strong>Fresh produce</strong>')
                && ! str_contains($html, '<script>')),
        );

    $this->get(route('news.show', 'private-draft'))->assertNotFound();
});

test('admin can edit a post and manage external links', function () {
    $admin = User::factory()->create();
    $blogPost = BlogPost::factory()->create();

    $this->actingAs($admin)
        ->put(route('admin.news.update', $blogPost), validBlogPostData([
            'title' => 'Updated Farm Update',
            'slug' => 'updated-farm-update',
            'status' => 'draft',
            'is_pinned' => false,
            'featured_image_upload_id' => null,
            'external_links' => [
                ['label' => 'Farm details', 'url' => 'https://example.com/farm'],
            ],
        ]))
        ->assertRedirect();

    $blogPost->refresh();
    expect($blogPost->title)->toBe('Updated Farm Update')
        ->and($blogPost->status)->toBe(BlogPost::STATUS_DRAFT)
        ->and($blogPost->published_at)->toBeNull()
        ->and($blogPost->external_links)->toBe([
            ['label' => 'Farm details', 'url' => 'https://example.com/farm'],
        ]);
});

test('admin cannot pin a fourth news post', function () {
    $admin = User::factory()->create();
    BlogPost::factory()->count(3)->published()->pinned()->create();
    Storage::fake('local');
    Storage::fake('s3');
    $this->actingAs($admin);
    $featuredImageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('farm.jpg'),
        'news-featured',
    );

    $this->from(route('admin.news.create'))
        ->post(route('admin.news.store'), validBlogPostData([
            'is_pinned' => true,
            'featured_image_upload_id' => $featuredImageUploadId,
        ]))
        ->assertRedirect(route('admin.news.create'))
        ->assertSessionHasErrors([
            'is_pinned' => 'Maximum 3 pinned news posts are allowed. Unpin another post first.',
        ]);

    $this->assertDatabaseCount('blog_posts', 3);
});

test('admin can search and filter news posts', function () {
    $admin = User::factory()->create();
    $matchingPost = BlogPost::factory()->published()->pinned()->create([
        'title' => 'Seasonal Harvest',
        'content' => 'Tomatoes are ready.',
    ]);
    BlogPost::factory()->create([
        'title' => 'Hidden Draft',
        'status' => BlogPost::STATUS_DRAFT,
    ]);
    BlogPost::factory()->published()->create([
        'title' => 'Other News',
        'content' => 'A farm update.',
    ]);

    $this->actingAs($admin)
        ->get(route('admin.news.index', [
            'search' => 'Tomatoes',
            'status' => 'published',
            'pinned' => '1',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/news/Index')
            ->has('posts.data', 1)
            ->where('posts.data.0.id', $matchingPost->id)
            ->where('filters.search', 'Tomatoes')
            ->where('filters.status', 'published')
            ->where('filters.pinned', '1'),
        );
});

test('article latest-news section excludes the current post and unpublished posts', function () {
    $currentPost = BlogPost::factory()->published()->create([
        'title' => 'Current Post',
        'slug' => 'current-post',
        'published_at' => now()->subDay(),
    ]);
    $latestPosts = BlogPost::factory()->count(4)->published()->sequence(
        ['published_at' => now()],
        ['published_at' => now()->subHours(2)],
        ['published_at' => now()->subHours(4)],
        ['published_at' => now()->subHours(6)],
    )->create();
    BlogPost::factory()->create([
        'title' => 'Draft News',
        'status' => BlogPost::STATUS_DRAFT,
    ]);

    $this->get(route('news.show', $currentPost->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('latestNews', 3)
            ->where('latestNews.0.id', $latestPosts[0]->id)
            ->where('latestNews.1.id', $latestPosts[1]->id)
            ->where('latestNews.2.id', $latestPosts[2]->id),
        );
});

test('admin can upload an optimized content image and delete a news post', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $admin = User::factory()->create();
    $blogPost = BlogPost::factory()->create();

    $this->actingAs($admin);
    $imageUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('content.png', 1000, 800)->size(350),
        'news-content',
    );

    $this
        ->postJson(route('admin.news.content-images.store', $blogPost), [
            'image_upload_id' => $imageUploadId,
        ])
        ->assertCreated()
        ->assertJsonStructure(['url']);

    $contentImage = $blogPost->fresh()->getFirstMedia('content_images');
    expect($contentImage)->not->toBeNull()
        ->and($contentImage->mime_type)->toBe('image/webp')
        ->and($contentImage->file_name)->toBe('news-image.webp');
    Storage::disk('s3')->assertExists($contentImage->getPathRelativeToRoot());

    $this->delete(route('admin.news.destroy', $blogPost))
        ->assertRedirect(route('admin.news.index'));

    $this->assertDatabaseMissing('blog_posts', ['id' => $blogPost->id]);
    $this->assertDatabaseMissing('media', ['id' => $contentImage->id]);
});

test('guests cannot access news management', function () {
    $this->get(route('admin.news.index'))
        ->assertRedirect(route('login'));
});
