<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Services\SeoMetadata;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Inertia\Inertia;
use Inertia\Response;

class PublicNewsController extends Controller
{
    public function index(SeoMetadata $seoMetadata): Response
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
            ->get(['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned']);

        $postPage = BlogPost::query()
            ->published()
            ->where('is_pinned', false)
            ->with(['media' => fn (MorphMany $query) => $query
                ->where('collection_name', 'featured_image')])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(12, ['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned'])
            ->withQueryString();

        $firstPostWithImage = $pinnedPosts
            ->concat($postPage->getCollection())
            ->first(fn (BlogPost $blogPost): bool => $blogPost->getFirstMedia('featured_image') !== null);
        $seo = $seoMetadata->build(
            title: 'Latest News',
            descriptionSources: ['Read farm updates, announcements, and stories from our team.'],
            imageUrl: $firstPostWithImage?->featuredImageUrl('large'),
            canonicalUrl: route('news.index'),
        );

        $pinnedPosts = $pinnedPosts
            ->map(fn (BlogPost $blogPost): array => $this->cardData($blogPost))
            ->all();
        $posts = $postPage->through(fn (BlogPost $blogPost): array => $this->cardData($blogPost));

        return Inertia::render('public/news/Index', [
            'seo' => $seo,
            'pinnedPosts' => $pinnedPosts,
            'posts' => $posts,
        ]);
    }

    public function show(BlogPost $blogPost, SeoMetadata $seoMetadata): Response
    {
        abort_unless($blogPost->status === BlogPost::STATUS_PUBLISHED, 404);
        $blogPost->load(['media' => fn (MorphMany $query) => $query
            ->whereIn('collection_name', ['featured_image', 'content_images'])]);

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

        $canonicalUrl = route('news.show', ['blogPost' => $blogPost->slug]);
        $seo = $seoMetadata->build(
            title: $blogPost->title,
            customTitle: $blogPost->seo_title,
            customDescription: $blogPost->seo_description,
            descriptionSources: [$blogPost->excerpt, $blogPost->renderedContent()],
            keywords: $blogPost->seo_keywords,
            imageUrl: $blogPost->featuredImageUrl('large')
                ?? $blogPost->getMedia('content_images')->first()?->getUrl('large'),
            canonicalUrl: $canonicalUrl,
            ogType: 'article',
        );
        $seo['structured_data'][] = $seoMetadata->articleSchema(
            $blogPost->title,
            $seo['description'],
            $seo['image_url'],
            $canonicalUrl,
            $blogPost->published_at?->toAtomString(),
            $blogPost->author_name,
        );

        return Inertia::render('public/news/Show', [
            'seo' => $seo,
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
