<?php

namespace App\Services;

use App\Models\BlogPost;
use Illuminate\Http\UploadedFile;
use RuntimeException;
use Spatie\Image\Enums\Fit;
use Spatie\Image\Image as ImageProcessor;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class StoreOptimizedNewsImage
{
    public function storeFeaturedImage(BlogPost $blogPost, UploadedFile $upload): Media
    {
        return $this->store($blogPost, $upload, 'featured_image');
    }

    public function storeContentImage(BlogPost $blogPost, UploadedFile $upload): Media
    {
        return $this->store($blogPost, $upload, 'content_images');
    }

    private function store(BlogPost $blogPost, UploadedFile $upload, string $collection): Media
    {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'news-image-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary file for news image optimization.');
        }

        $optimizedPath = $temporaryPath.'.webp';

        try {
            ImageProcessor::load($upload->getPathname())
                ->fit(Fit::Max, 1200, 1200)
                ->format('webp')
                ->quality(82)
                ->save($optimizedPath);

            return $blogPost
                ->addMedia($optimizedPath)
                ->usingFileName('news-image.webp')
                ->toMediaCollection($collection);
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
