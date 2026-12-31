<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Inertia\Inertia;
use Inertia\Response;

class PublicNewsController extends Controller
{
    public function index(): Response
    {
        $pinnedPosts = BlogPost::query()
            ->published()
            ->where('is_pinned', true)
            ->with(['media' => fn (MorphMany $query) => $query
                ->where('collection_name', 'featured_image')])
            ->orderByDesc('pinned_at')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned'])
            ->map(fn (BlogPost $blogPost): array => $this->cardData($blogPost))
            ->all();

        $posts = BlogPost::query()
            ->published()
            ->where('is_pinned', false)
            ->with(['media' => fn (MorphMany $query) => $query
                ->where('collection_name', 'featured_image')])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(12, ['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned'])
            ->withQueryString()
            ->through(fn (BlogPost $blogPost): array => $this->cardData($blogPost));

        return Inertia::render('public/news/Index', [
            'pinnedPosts' => $pinnedPosts,
            'posts' => $posts,
        ]);
    }

    public function show(BlogPost $blogPost): Response
    {
        abort_unless($blogPost->status === BlogPost::STATUS_PUBLISHED, 404);
        $blogPost->load(['media' => fn (MorphMany $query) => $query
            ->where('collection_name', 'featured_image')]);

        $latestNews = BlogPost::query()
            ->published()
            ->whereKeyNot($blogPost->getKey())
            ->with(['media' => fn (MorphMany $query) => $query
                ->where('collection_name', 'featured_image')])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned'])
            ->map(fn (BlogPost $latestPost): array => $this->cardData($latestPost))
            ->all();

        return Inertia::render('public/news/Show', [
            'post' => [
                ...$this->cardData($blogPost),
                'featured_image_url' => $blogPost->featuredImageUrl('large'),
                'content_html' => $blogPost->renderedContent(),
                'author_name' => $blogPost->author_name,
                'external_links' => $blogPost->external_links ?? [],
            ],
            'latestNews' => $latestNews,
        ]);
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     slug: string,
     *     excerpt: string,
     *     published_at: ?string,
     *     is_pinned: bool,
     *     featured_image_url: ?string,
     *     featured_image_srcset: ?string
     * }
     */
    private function cardData(BlogPost $blogPost): array
    {
        return [
            'id' => $blogPost->id,
            'title' => $blogPost->title,
            'slug' => $blogPost->slug,
            'excerpt' => $blogPost->excerpt,
            'published_at' => $blogPost->published_at?->toIso8601String(),
            'is_pinned' => $blogPost->is_pinned,
            'featured_image_url' => $blogPost->featuredImageUrl('small'),
            'featured_image_srcset' => $blogPost->featuredImageSrcset(),
        ];
    }
}
