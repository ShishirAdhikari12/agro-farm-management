<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class SiteSetting extends Model implements HasMedia
{
    use InteractsWithMedia;

    protected $fillable = [
        'farm_name',
        'tagline',

        'logo',
        'favicon',

        'hero_title',
        'hero_subtitle',
        'hero_image',

        'phone',
        'email',
        'website',
        'address',

        'facebook',
        'instagram',
        'youtube',
        'tiktok',
        'whatsapp',
    ];

    public function registerMediaCollections(): void
    {
        $this
            ->addMediaCollection('logo')
            ->singleFile()
            ->useDisk('public');

        $this
            ->addMediaCollection('favicon')
            ->singleFile()
            ->useDisk('public');

        $this
            ->addMediaCollection('hero')
            ->singleFile()
            ->useDisk('public');
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        if ($media?->mime_type === 'image/webp') {
            return;
        }

        $this
            ->addMediaConversion('hero')
            ->nonQueued()
            ->width(1920)
            ->format('webp')
            ->quality(80);

        $this
            ->addMediaConversion('logo')
            ->nonQueued()
            ->width(500)
            ->format('webp')
            ->quality(90);

        $this
            ->addMediaConversion('favicon')
            ->nonQueued()
            ->width(64)
            ->format('webp')
            ->quality(90);
    }
}
