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
        $this
            ->addMediaConversion('hero')
            ->width(1920)
            ->format('webp')
            ->quality(80)
            ->nonQueued();

        $this
            ->addMediaConversion('logo')
            ->width(500)
            ->format('webp')
            ->quality(90)
            ->nonQueued();

        $this
            ->addMediaConversion('favicon')
            ->width(64)
            ->format('webp')
            ->quality(90)
            ->nonQueued();
    }
}
