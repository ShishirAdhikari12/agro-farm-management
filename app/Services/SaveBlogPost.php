<?php

namespace App\Services;

use App\Models\BlogPost;
use App\Models\User;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class SaveBlogPost
{
    public function __construct(private TemporaryImageUploadService $uploads) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function store(array $attributes, string $featuredImageUploadId, User $user): BlogPost
    {
        $this->uploads->readyUploads([$featuredImageUploadId], $user, 'news-featured');

        $blogPost = DB::transaction(function () use ($attributes): BlogPost {
            $isPinned = (bool) $attributes['is_pinned'];
            $this->ensurePinCapacity($isPinned);

            $attributes['published_at'] = $this->publishedAt($attributes);
            $attributes['pinned_at'] = $isPinned ? now() : null;

            return BlogPost::create($attributes);
        });

        try {
            $this->uploads->attach(
                $featuredImageUploadId,
                $user,
                'news-featured',
                $blogPost,
                'featured_image',
                'news-image.webp',
            );
        } catch (Throwable $exception) {
            $blogPost->clearMediaCollection('featured_image');
            $blogPost->delete();

            throw $exception;
        }

        return $blogPost;
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(
        BlogPost $blogPost,
        array $attributes,
        ?string $featuredImageUploadId,
        User $user,
    ): BlogPost {
        if ($featuredImageUploadId !== null) {
            $this->uploads->readyUploads([$featuredImageUploadId], $user, 'news-featured');
        }

        DB::transaction(function () use ($blogPost, $attributes): void {
            $wasPinned = $blogPost->is_pinned;
            $isPinned = (bool) $attributes['is_pinned'];
            $this->ensurePinCapacity($isPinned, $blogPost);

            $attributes['published_at'] = $this->publishedAt($attributes, $blogPost);
            $attributes['pinned_at'] = match (true) {
                ! $isPinned => null,
                $wasPinned => $blogPost->pinned_at,
                default => now(),
            };

            $blogPost->update($attributes);
        });

        if ($featuredImageUploadId !== null) {
            $this->uploads->attach(
                $featuredImageUploadId,
                $user,
                'news-featured',
                $blogPost,
                'featured_image',
                'news-image.webp',
            );
        }

        return $blogPost;
    }

    private function ensurePinCapacity(bool $isPinned, ?BlogPost $current = null): void
    {
        if (! $isPinned || $current?->is_pinned) {
            return;
        }

        $pinLock = DB::table('blog_post_pin_locks')
            ->where('id', 1)
            ->lockForUpdate()
            ->first();

        if ($pinLock === null) {
            throw new RuntimeException('The news pin-capacity lock is missing.');
        }

        $pinnedPosts = BlogPost::query()->where('is_pinned', true);

        if ($current !== null) {
            $pinnedPosts->whereKeyNot($current->getKey());
        }

        if ($pinnedPosts->count() >= 3) {
            throw ValidationException::withMessages([
                'is_pinned' => 'Maximum 3 pinned news posts are allowed. Unpin another post first.',
            ]);
        }
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function publishedAt(array $attributes, ?BlogPost $current = null): ?CarbonInterface
    {
        if ($attributes['status'] !== BlogPost::STATUS_PUBLISHED) {
            return null;
        }

        $providedDate = $attributes['published_at'] ?? null;

        if (is_string($providedDate) && $providedDate !== '') {
            return CarbonImmutable::parse($providedDate);
        }

        return $current?->published_at ?? now();
    }
}
