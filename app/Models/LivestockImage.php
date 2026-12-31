<?php

namespace App\Models;

use Database\Factories\LivestockImageFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class LivestockImage extends Model implements HasMedia
{
    /** @use HasFactory<LivestockImageFactory> */
    use HasFactory, InteractsWithMedia;

    protected $fillable = [
        'livestock_id',
        'image_path',
        'alt_text',
        'sort_order',
    ];

    /**
     * @return BelongsTo<Livestock, $this>
     */
    public function livestock(): BelongsTo
    {
        return $this->belongsTo(Livestock::class);
    }

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('images')->useDisk('public');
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

        $conversion = $this->addMediaConversion('thumbnail');
        $conversion->nonQueued();
        $conversion->fit(Fit::Max, 320, 320);
        $conversion->format('webp');
        $conversion->quality(72);
    }
}
