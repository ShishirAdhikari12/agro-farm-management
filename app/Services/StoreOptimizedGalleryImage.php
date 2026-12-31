<?php

namespace App\Services;

use App\Models\GalleryItem;
use Illuminate\Http\UploadedFile;
use RuntimeException;
use Spatie\Image\Enums\Fit;
use Spatie\Image\Image as ImageProcessor;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class StoreOptimizedGalleryImage
{
    public function store(GalleryItem $galleryItem, UploadedFile $upload): Media
    {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'gallery-image-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary file for gallery image optimization.');
        }

        $optimizedPath = $temporaryPath.'.webp';

        try {
            ImageProcessor::load($upload->getPathname())
                ->fit(Fit::Max, 1200, 1200)
                ->format('webp')
                ->quality(82)
                ->save($optimizedPath);

            return $galleryItem
                ->addMedia($optimizedPath)
                ->usingFileName('gallery-image.webp')
                ->toMediaCollection('image');
        } finally {
            if (file_exists($temporaryPath)) {
                unlink($temporaryPath);
            }

            if (file_exists($optimizedPath)) {
                unlink($optimizedPath);
            }
        }
    }
}
