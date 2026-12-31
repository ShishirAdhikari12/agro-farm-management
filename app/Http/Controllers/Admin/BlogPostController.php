<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterBlogPostsRequest;
use App\Http\Requests\SaveBlogPostRequest;
use App\Http\Requests\StoreBlogContentImageRequest;
use App\Models\BlogPost;
use App\Services\SaveBlogPost;
use App\Services\StoreOptimizedNewsImage;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class BlogPostController extends Controller
{
    public function index(FilterBlogPostsRequest $request): Response
    {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');
        $status = $filters['status'] ?? '';
        $pinned = $filters['pinned'] ?? '';

        $posts = BlogPost::query()
            ->select([
                'id',
                'title',
                'slug',
                'status',
                'published_at',
                'is_pinned',
                'pinned_at',
                'updated_at',
            ])
            ->with(['media' => fn (MorphMany $query) => $query
                ->where('collection_name', 'featured_image')])
            ->when($search !== '', function ($query) use ($search): void {
                $like = "%{$search}%";
                $query->where(function ($query) use ($like): void {
                    $query->where('title', 'like', $like)
                        ->orWhere('content', 'like', $like);
                });
            })
            ->when($status !== '', fn ($query) => $query->where('status', $status))
            ->when($pinned !== '', fn ($query) => $query->where('is_pinned', $pinned === '1'))
            ->orderByDesc('is_pinned')
            ->orderByDesc('pinned_at')
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (BlogPost $blogPost): array => [
                'id' => $blogPost->id,
                'title' => $blogPost->title,
                'slug' => $blogPost->slug,
                'status' => $blogPost->status,
                'published_at' => $blogPost->published_at?->toIso8601String(),
                'is_pinned' => $blogPost->is_pinned,
                'featured_image_url' => $blogPost->featuredImageUrl('thumbnail'),
            ]);

        return Inertia::render('admin/news/Index', [
            'posts' => $posts,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'pinned' => $pinned,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/news/Form', [
            'post' => null,
        ]);
    }

    public function store(SaveBlogPostRequest $request, SaveBlogPost $saveBlogPost): RedirectResponse
    {
        $data = $request->validated();
        $featuredImage = $data['featured_image'] ?? null;
        unset($data['featured_image']);

        if (! $featuredImage instanceof UploadedFile) {
            throw ValidationException::withMessages([
                'featured_image' => 'A featured image is required.',
            ]);
        }

        $blogPost = $saveBlogPost->store($data, $featuredImage);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $blogPost->status === BlogPost::STATUS_PUBLISHED
                ? 'News article published.'
                : 'Draft saved.',
        ]);

        return to_route('admin.news.edit', $blogPost);
    }

    public function edit(BlogPost $blogPost): Response
    {
        $blogPost->load(['media' => fn (MorphMany $query) => $query
            ->where('collection_name', 'featured_image')]);

        return Inertia::render('admin/news/Form', [
            'post' => [
                ...$blogPost->only([
                    'id',
                    'title',
                    'slug',
                    'excerpt',
                    'content',
                    'status',
                    'is_pinned',
                    'author_name',
                    'external_links',
                    'seo_title',
                    'seo_description',
                    'seo_keywords',
                ]),
                'published_at' => $blogPost->published_at?->format('Y-m-d\TH:i'),
                'featured_image_url' => $blogPost->featuredImageUrl('medium'),
            ],
        ]);
    }

    public function update(
        SaveBlogPostRequest $request,
        BlogPost $blogPost,
        SaveBlogPost $saveBlogPost,
    ): RedirectResponse {
        $data = $request->validated();
        $featuredImage = $data['featured_image'] ?? null;
        unset($data['featured_image']);

        if ($featuredImage !== null && ! $featuredImage instanceof UploadedFile) {
            throw ValidationException::withMessages([
                'featured_image' => 'The featured image upload is invalid.',
            ]);
        }

        $saveBlogPost->update($blogPost, $data, $featuredImage);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $blogPost->status === BlogPost::STATUS_PUBLISHED
                ? 'News article updated.'
                : 'Draft updated.',
        ]);

        return to_route('admin.news.edit', $blogPost);
    }

    public function destroy(BlogPost $blogPost): RedirectResponse
    {
        $blogPost->clearMediaCollection('featured_image');
        $blogPost->clearMediaCollection('content_images');
        $blogPost->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'News article deleted.',
        ]);

        return to_route('admin.news.index');
    }

    public function storeContentImage(
        StoreBlogContentImageRequest $request,
        BlogPost $blogPost,
        StoreOptimizedNewsImage $storeOptimizedNewsImage,
    ): JsonResponse {
        /** @var UploadedFile $image */
        $image = $request->validated('image');
        $media = $storeOptimizedNewsImage->storeContentImage($blogPost, $image);

        return response()->json([
            'url' => $media->getUrl('medium'),
        ], 201);
    }
}
