<?php

namespace App\Models;

use Database\Factories\BlogPostFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class BlogPost extends Model implements HasMedia
{
    /** @use HasFactory<BlogPostFactory> */
    use HasFactory, InteractsWithMedia;

    public const STATUS_DRAFT = 'draft';

    public const STATUS_PUBLISHED = 'published';

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'content',
        'status',
        'published_at',
        'is_pinned',
        'pinned_at',
        'author_name',
        'external_links',
        'seo_title',
        'seo_description',
        'seo_keywords',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'pinned_at' => 'datetime',
            'is_pinned' => 'boolean',
            'external_links' => 'array',
        ];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('featured_image')
            ->singleFile()
            ->useDisk('public');

        $this->addMediaCollection('content_images')
            ->useDisk('public');
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('large')
            ->fit(Fit::Max, 1200, 1200)
            ->format('webp')
            ->quality(82)
            ->nonQueued();

        $this->addMediaConversion('medium')
            ->fit(Fit::Max, 800, 800)
            ->format('webp')
            ->quality(80)
            ->nonQueued();

        $this->addMediaConversion('small')
            ->fit(Fit::Max, 400, 400)
            ->format('webp')
            ->quality(78)
            ->nonQueued();

        $this->addMediaConversion('thumbnail')
            ->fit(Fit::Crop, 320, 240)
            ->format('webp')
            ->quality(75)
            ->nonQueued();
    }

    public function featuredImageUrl(string $conversion = 'medium'): ?string
    {
        return $this->getFirstMedia('featured_image')?->getUrl($conversion);
    }

    public function featuredImageSrcset(): ?string
    {
        $media = $this->getFirstMedia('featured_image');

        if ($media === null) {
            return null;
        }

        return collect([
            ['small', 400],
            ['medium', 800],
            ['large', 1200],
        ])
            ->map(fn (array $size): string => $media->getUrl($size[0]).' '.$size[1].'w')
            ->implode(', ');
    }

    public function renderedContent(): string
    {
        return Str::markdown($this->content, [
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
        ]);
    }
}
