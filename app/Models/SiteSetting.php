<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;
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
        'use_database_logo',
        'use_database_favicon',

        'hero_title',
        'hero_subtitle',
        'hero_image',
        'use_database_hero',

        'phone',
        'email',
        'website',
        'address',
        'business_hours',
        'map_embed_url',

        'facebook',
        'instagram',
        'youtube',
        'tiktok',
        'whatsapp',
    ];

    protected $casts = [
        'use_database_logo' => 'boolean',
        'use_database_favicon' => 'boolean',
        'use_database_hero' => 'boolean',
    ];

    protected $attributes = [
        'use_database_logo' => false,
        'use_database_favicon' => false,
        'use_database_hero' => false,
    ];

    public function logoUrl(?bool $useDatabase = null): ?string
    {
        return $this->imageUrl(
            'logo',
            'logo',
            'logo',
            $useDatabase ?? $this->use_database_logo ?? false,
            ['svg', 'webp', 'avif', 'png', 'jpg', 'jpeg', 'gif', 'bmp'],
        );
    }

    public function faviconUrl(?bool $useDatabase = null): ?string
    {
        return $this->imageUrl(
            'favicon',
            'favicon',
            'favicon',
            $useDatabase ?? $this->use_database_favicon ?? false,
            ['ico', 'svg'],
            true,
        );
    }

    public function heroImageUrl(?bool $useDatabase = null): ?string
    {
        return $this->imageUrl(
            'hero',
            'hero_image',
            'hero',
            $useDatabase ?? $this->use_database_hero ?? false,
            ['webp', 'avif', 'jpg', 'jpeg', 'png', 'gif', 'bmp', 'svg'],
        );
    }

    public function heroImageSrcset(?bool $useDatabase = null): ?string
    {
        $useDatabase ??= $this->use_database_hero ?? false;

        if ($useDatabase) {
            $path = $this->getAttribute('hero_image');

            if (is_string($path) && $path !== '' && Storage::disk('public')->exists($path)) {
                if (strtolower(pathinfo($path, PATHINFO_EXTENSION)) === 'svg') {
                    return null;
                }

                $srcset = [];
                $smallPath = pathinfo($path, PATHINFO_DIRNAME) . '/' . pathinfo($path, PATHINFO_FILENAME) . '-small.webp';

                if (Storage::disk('public')->exists($smallPath)) {
                    $srcset[] = Storage::disk('public')->url($smallPath) . ' 640w';
                }

                $srcset[] = Storage::disk('public')->url($path) . ' 1280w';

                return implode(', ', $srcset);
            }

            $media = $this->getFirstMedia('hero');

            if ($media === null) {
                return null;
            }

            $srcset = [];

            if ($media->hasGeneratedConversion('hero-small')) {
                $srcset[] = $media->getUrl('hero-small') . ' 640w';
            }

            if ($media->hasGeneratedConversion('hero')) {
                $srcset[] = $media->getUrl('hero') . ' 1280w';
            }

            return $srcset === [] ? null : implode(', ', $srcset);
        }

        $heroImage = $this->heroImageUrl(false);

        if ($heroImage === null) {
            return null;
        }

        $smallPath = public_path('hero-small.webp');

        if ($heroImage === asset('hero.webp') && is_file($smallPath)) {
            return asset('hero-small.webp') . ' 640w, ' . $heroImage . ' 1280w';
        }

        return "{$heroImage} 1280w";
    }

    public function registerMediaCollections(): void
    {
        $this
            ->addMediaCollection('logo')
            ->singleFile()
            ->useDisk('s3');

        $this
            ->addMediaCollection('favicon')
            ->singleFile()
            ->useDisk('s3');

        $this
            ->addMediaCollection('hero')
            ->singleFile()
            ->useDisk('s3');
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        if ($media !== null && strtolower(pathinfo($media->file_name, PATHINFO_EXTENSION)) === 'svg') {
            return;
        }

        $this
            ->addMediaConversion('hero')
            ->performOnCollections('hero')
            ->nonQueued()
            ->width(1280)
            ->format('webp')
            ->quality(60);

        $this
            ->addMediaConversion('hero-small')
            ->performOnCollections('hero')
            ->nonQueued()
            ->width(640)
            ->format('webp')
            ->quality(60);
    }

    /**
     * @param  list<string>  $preferredExtensions
     */
    private function imageUrl(
        string $collection,
        string $pathAttribute,
        string $conversion,
        bool $useDatabase,
        array $preferredExtensions,
        bool $limitToPreferredExtensions = false,
    ): ?string {
        if ($useDatabase) {
            $path = $this->getAttribute($pathAttribute);

            if (is_string($path) && $path !== '' && Storage::disk('public')->exists($path)) {
                return Storage::disk('public')->url($path);
            }

            return $this->getFirstMedia($collection)?->getAvailableUrl([$conversion]);
        }

        foreach ($preferredExtensions as $extension) {
            $file = public_path($collection . '.' . $extension);

            if (is_file($file)) {
                return asset(basename($file));
            }
        }

        $files = glob(public_path($collection . '.*')) ?: [];

        foreach ($files as $file) {
            $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));

            if (
                !is_file($file)
                || ($limitToPreferredExtensions && !in_array($extension, $preferredExtensions, true))
            ) {
                continue;
            }

            $mimeType = mime_content_type($file);

            if ($mimeType !== false && str_starts_with($mimeType, 'image/')) {
                return asset(basename($file));
            }
        }

        return null;
    }
}
