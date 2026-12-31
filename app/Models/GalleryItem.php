<?php

namespace App\Models;

use Database\Factories\GalleryItemFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class GalleryItem extends Model implements HasMedia
{
    /** @use HasFactory<GalleryItemFactory> */
    use HasFactory, InteractsWithMedia;

    protected $fillable = [
        'title',
        'description',
        'category',
        'source_type',
        'source_id',
        'source_media_id',
        'is_pinned',
        'pin_order',
        'display_order',
    ];

    protected function casts(): array
    {
        return [
            'is_pinned' => 'boolean',
            'pin_order' => 'integer',
            'display_order' => 'integer',
        ];
    }

    public function source(): MorphTo
    {
        return $this->morphTo('source', 'source_type', 'source_id');
    }

    public function scopePubliclyAvailable(Builder $query): Builder
    {
        return $query
            ->whereNotNull('source_media_id')
            ->where(function (Builder $query): void {
                $query->where(function (Builder $uploadQuery): void {
                    $uploadQuery->where('source_type', 'upload')
                        ->whereHas('media');
                })
                    ->orWhere(function (Builder $productQuery): void {
                        $productQuery->where('source_type', 'product')
                            ->whereHasMorph('source', [Product::class], fn (Builder $query) => $query->where('status', 'published'));
                    })
                    ->orWhere(function (Builder $livestockQuery): void {
                        $livestockQuery->where('source_type', 'livestock')
                            ->whereHasMorph('source', [Livestock::class], fn (Builder $query) => $query->where('status', 'published'));
                    })
                    ->orWhere(function (Builder $blogQuery): void {
                        $blogQuery->where('source_type', 'blog')
                            ->whereHasMorph('source', [BlogPost::class], fn (Builder $query) => $query->where('status', BlogPost::STATUS_PUBLISHED));
                    });
            });
    }

    public function sourceMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'source_media_id');
    }

    public function imageMedia(): ?Media
    {
        return $this->source_media_id !== null
            ? $this->sourceMedia
            : $this->getFirstMedia('image');
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('image')
            ->singleFile()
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
}
