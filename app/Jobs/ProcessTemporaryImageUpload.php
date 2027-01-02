<?php

namespace App\Jobs;

use App\Models\TemporaryImageUpload;
use App\Services\TemporaryImageUploadService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Spatie\Image\Enums\Fit;
use Spatie\Image\Image as ImageProcessor;
use Throwable;

class ProcessTemporaryImageUpload implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 120;

    public function __construct(public string $uploadId) {}

    public function handle(): void
    {
        $upload = TemporaryImageUpload::query()->find($this->uploadId);

        if ($upload === null || $upload->status !== 'processing') {
            return;
        }

        $source = Storage::disk('local')->path($upload->source_path);
        $extension = strtolower(pathinfo($upload->original_name, PATHINFO_EXTENSION));

        if (! is_file($source)) {
            throw new RuntimeException('The staged image is no longer available.');
        }

        if (in_array($extension, ['svg', 'ico'], true)) {
            $processedPath = 'site-settings/uploads/'.$upload->id.'.'.$extension;
            $stream = fopen($source, 'rb');

            if ($stream === false) {
                throw new RuntimeException('Unable to read the staged image.');
            }

            try {
                if (! Storage::disk('public')->put($processedPath, $stream)) {
                    throw new RuntimeException('Unable to store the staged site image.');
                }
            } finally {
                fclose($stream);
            }

            $upload->update([
                'processed_disk' => 'public',
                'processed_path' => $processedPath,
                'status' => 'ready',
            ]);

            Storage::disk('local')->delete($upload->source_path);

            return;
        }

        $dimensions = match ($upload->purpose) {
            'product', 'livestock' => [1600, 1200],
            'testimonial' => [400, 400],
            'site-favicon' => [64, 64],
            'site-logo' => [500, 500],
            'site-hero' => [1280, 1200],
            default => [1200, 1200],
        };
        $quality = match ($upload->purpose) {
            'site-hero' => 60,
            'testimonial' => 75,
            'site-logo', 'site-favicon' => 90,
            default => 82,
        };
        $temporaryPath = tempnam(sys_get_temp_dir(), 'staged-image-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary image file.');
        }

        $optimizedPath = $temporaryPath.'.webp';
        $smallPath = $temporaryPath.'-small.webp';
        $s3 = Storage::disk('s3');
        $processedPath = 'temporary-image-uploads/'.$upload->id.'/optimized.webp';
        $smallStoragePath = null;

        try {
            ImageProcessor::load($source)
                ->fit(Fit::Max, $dimensions[0], $dimensions[1])
                ->format('webp')
                ->quality($quality)
                ->save($optimizedPath);

            if ($upload->purpose === 'site-hero') {
                ImageProcessor::load($source)
                    ->fit(Fit::Max, 640, 640)
                    ->format('webp')
                    ->quality($quality)
                    ->save($smallPath);
                $smallStoragePath = 'temporary-image-uploads/'.$upload->id.'/small.webp';
            }

            $this->putFile($s3, $processedPath, $optimizedPath);

            if ($smallStoragePath !== null) {
                $this->putFile($s3, $smallStoragePath, $smallPath);
            }

            $updates = [
                'processed_disk' => 's3',
                'processed_path' => $processedPath,
                'small_path' => $smallStoragePath,
                'updated_at' => now(),
            ];
            if ($upload->target_type === null || $upload->target_id === null) {
                $updates['status'] = 'ready';
            }

            $stored = TemporaryImageUpload::query()
                ->whereKey($upload->id)
                ->where('status', 'processing')
                ->update($updates);

            if ($stored === 0) {
                $s3->delete($processedPath);
                if ($smallStoragePath !== null) {
                    $s3->delete($smallStoragePath);
                }
                Storage::disk('local')->delete($upload->source_path);

                return;
            }

            if ($upload->target_type !== null && $upload->target_id !== null) {
                $attached = app(TemporaryImageUploadService::class)
                    ->attachToCatalogRecord($upload->id);

                if (! $attached) {
                    $s3->delete($processedPath);
                    if ($smallStoragePath !== null) {
                        $s3->delete($smallStoragePath);
                    }
                }
            }

            Storage::disk('local')->delete($upload->source_path);
        } finally {
            foreach ([$temporaryPath, $optimizedPath, $smallPath] as $path) {
                if (is_file($path)) {
                    unlink($path);
                }
            }
        }
    }

    public function failed(?Throwable $exception): void
    {
        $upload = TemporaryImageUpload::query()->find($this->uploadId);

        if ($upload === null) {
            return;
        }

        $markedFailed = TemporaryImageUpload::query()
            ->whereKey($upload->id)
            ->where('status', 'processing')
            ->update([
                'status' => 'failed',
                'error_message' => 'Image processing or upload failed. Try again.',
            ]);

        if ($markedFailed === 0) {
            return;
        }

        Storage::disk('local')->delete($upload->source_path);

        if ($upload->processed_disk === 's3' && $upload->processed_path !== null) {
            Storage::disk('s3')->delete($upload->processed_path);
        }

        Storage::disk('s3')->delete('temporary-image-uploads/'.$upload->id.'/optimized.webp');

        if ($upload->processed_disk === 's3' && $upload->small_path !== null) {
            Storage::disk('s3')->delete($upload->small_path);
        }

        Storage::disk('s3')->delete('temporary-image-uploads/'.$upload->id.'/small.webp');
        if ($upload->processed_disk === 'public' && $upload->processed_path !== null) {
            Storage::disk('public')->delete($upload->processed_path);
        }

    }

    private function putFile(FilesystemAdapter $disk, string $storagePath, string $localPath): void
    {
        $stream = fopen($localPath, 'rb');

        if ($stream === false) {
            throw new RuntimeException('Unable to read the optimized image.');
        }

        try {
            if (! $disk->put($storagePath, $stream)) {
                throw new RuntimeException('Unable to upload the optimized image.');
            }
        } finally {
            fclose($stream);
        }
    }
}
