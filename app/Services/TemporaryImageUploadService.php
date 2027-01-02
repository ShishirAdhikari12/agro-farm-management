<?php

namespace App\Services;

use App\Models\Livestock;
use App\Models\LivestockImage;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\TemporaryImageUpload;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class TemporaryImageUploadService
{
    /**
     * @param  list<string>  $uploadIds
     * @return array<string, TemporaryImageUpload>
     */
    public function readyUploads(array $uploadIds, User $user, string $purpose): array
    {
        if (count($uploadIds) !== count(array_unique($uploadIds))) {
            throw ValidationException::withMessages([
                'image_uploads' => 'The same image cannot be uploaded more than once.',
            ]);
        }

        $uploads = TemporaryImageUpload::query()
            ->whereIn('id', $uploadIds)
            ->where('user_id', $user->getKey())
            ->where('purpose', $purpose)
            ->where('status', 'ready')
            ->whereNull('consumed_at')
            ->where('expires_at', '>', now())
            ->get()
            ->keyBy('id');

        if ($uploads->count() !== count($uploadIds)) {
            throw ValidationException::withMessages([
                'image_uploads' => 'An image is still processing or is no longer available. Upload it again.',
            ]);
        }

        return $uploads->all();
    }

    public function attach(
        string $uploadId,
        User $user,
        string $purpose,
        HasMedia $target,
        string $collection,
        string $fileName = 'optimized.webp',
    ): Media {
        $upload = $this->readyUploads([$uploadId], $user, $purpose)[$uploadId];

        if ($upload->processed_disk !== 's3' || $upload->processed_path === null) {
            throw ValidationException::withMessages([
                'image_uploads' => 'This image is not ready to attach. Upload it again.',
            ]);
        }

        $media = $target
            ->addMediaFromDisk($upload->processed_path, 's3')
            ->usingFileName($fileName)
            ->toMediaCollection($collection);

        Storage::disk('s3')->delete($upload->processed_path);

        if ($upload->small_path !== null) {
            Storage::disk('s3')->delete($upload->small_path);
        }

        $upload->delete();

        return $media;
    }

    public function attachToCatalogRecord(string $uploadId): bool
    {
        $initialUpload = TemporaryImageUpload::query()->find($uploadId);

        if (
            $initialUpload === null
            || $initialUpload->target_type === null
            || $initialUpload->target_id === null
        ) {
            return false;
        }

        $targetType = $initialUpload->target_type;
        $targetId = $initialUpload->target_id;
        $stagedFiles = DB::transaction(function () use ($uploadId, $targetType, $targetId): ?array {
            if ($targetType === 'product') {
                $product = Product::query()->lockForUpdate()->findOrFail($targetId);
            } elseif ($targetType === 'livestock') {
                $livestock = Livestock::query()->lockForUpdate()->findOrFail($targetId);
            } else {
                throw new RuntimeException('The image upload target is invalid.');
            }

            $upload = TemporaryImageUpload::query()
                ->lockForUpdate()
                ->find($uploadId);

            if (
                $upload === null
                || $upload->status !== 'processing'
                || $upload->target_type === null
                || $upload->target_id === null
                || $upload->target_type !== $targetType
                || $upload->target_id !== $targetId
                || $upload->processed_disk !== 's3'
                || $upload->processed_path === null
            ) {
                return null;
            }

            $image = $targetType === 'product'
                ? $this->productImageForUpload($upload, $product)
                : $this->livestockImageForUpload($upload, $livestock);
            $media = $image->getFirstMedia('images')
                ?? $image
                    ->addMediaFromDisk($upload->processed_path, 's3')
                    ->usingFileName('medium.webp')
                    ->toMediaCollection('images');

            $image->update(['image_path' => $media->getPathRelativeToRoot()]);
            $stagedFiles = [
                'processed_path' => $upload->processed_path,
                'small_path' => $upload->small_path,
            ];
            $upload->update([
                'status' => 'ready',
                'result_url' => $media->getUrl(),
                'processed_disk' => null,
                'processed_path' => null,
                'small_path' => null,
                'consumed_at' => now(),
            ]);

            return $stagedFiles;
        });

        if ($stagedFiles === null) {
            return false;
        }

        Storage::disk('s3')->delete($stagedFiles['processed_path']);

        if ($stagedFiles['small_path'] !== null) {
            Storage::disk('s3')->delete($stagedFiles['small_path']);
        }

        return true;
    }

    public function deleteAllCatalogImages(string $targetType, int $targetId): int
    {
        if (! in_array($targetType, ['product', 'livestock'], true)) {
            throw new RuntimeException('The image upload target is invalid.');
        }

        [$deletedCount, $stagedFiles] = DB::transaction(function () use ($targetType, $targetId): array {
            if ($targetType === 'product') {
                $target = Product::query()->lockForUpdate()->findOrFail($targetId);
            } else {
                $target = Livestock::query()->lockForUpdate()->findOrFail($targetId);
            }

            $uploads = TemporaryImageUpload::query()
                ->where('target_type', $targetType)
                ->where('target_id', $targetId)
                ->orderBy('id')
                ->lockForUpdate()
                ->get();

            $stagedFiles = $uploads->map(fn (TemporaryImageUpload $upload): array => [
                'source_path' => $upload->source_path,
                'processed_disk' => $upload->processed_disk,
                'processed_path' => $upload->processed_path,
                'small_path' => $upload->small_path,
            ])->all();

            $images = $target->images()->get();

            foreach ($images as $image) {
                $image->delete();
            }

            TemporaryImageUpload::query()
                ->whereKey($uploads->modelKeys())
                ->delete();

            return [$images->count(), $stagedFiles];
        });

        foreach ($stagedFiles as $stagedFile) {
            Storage::disk('local')->delete($stagedFile['source_path']);

            if ($stagedFile['processed_disk'] !== null && $stagedFile['processed_path'] !== null) {
                Storage::disk($stagedFile['processed_disk'])->delete($stagedFile['processed_path']);
            }

            if ($stagedFile['small_path'] !== null) {
                Storage::disk('s3')->delete($stagedFile['small_path']);
            }
        }

        return $deletedCount;
    }

    private function productImageForUpload(
        TemporaryImageUpload $upload,
        Product $product,
    ): ProductImage {
        $image = $upload->target_image_id === null
            ? null
            : $product->images()->lockForUpdate()->find($upload->target_image_id);

        if ($image === null) {
            $sortOrder = (int) ($product->images()->max('sort_order') ?? -1) + 1;
            $image = $product->images()->create([
                'image_path' => '',
                'sort_order' => $sortOrder,
            ]);
            $upload->update(['target_image_id' => $image->getKey()]);
        }

        return $image;
    }

    private function livestockImageForUpload(
        TemporaryImageUpload $upload,
        Livestock $livestock,
    ): LivestockImage {
        $image = $upload->target_image_id === null
            ? null
            : $livestock->images()->lockForUpdate()->find($upload->target_image_id);

        if ($image === null) {
            $sortOrder = (int) ($livestock->images()->max('sort_order') ?? -1) + 1;
            $image = $livestock->images()->create([
                'image_path' => '',
                'alt_text' => $livestock->name,
                'sort_order' => $sortOrder,
            ]);
            $upload->update(['target_image_id' => $image->getKey()]);
        }

        return $image;
    }

    /**
     * Copy a completed site-setting upload to the public disk and return its final path.
     *
     * @return array{path: string, small_path: ?string}
     */
    public function copySiteSettingImage(
        string $uploadId,
        User $user,
        string $purpose,
        string $filename,
    ): array {
        $upload = $this->readyUploads([$uploadId], $user, $purpose)[$uploadId];

        if ($upload->processed_disk === null || $upload->processed_path === null) {
            throw ValidationException::withMessages([
                $this->siteSettingField($purpose) => 'This image is not ready. Upload it again.',
            ]);
        }

        $extension = strtolower(pathinfo($upload->processed_path, PATHINFO_EXTENSION));
        $path = 'site-settings/'.$filename.'.'.$extension;
        $this->copyBetweenDisks(
            $upload->processed_disk,
            $upload->processed_path,
            'public',
            $path,
        );

        $smallPath = null;
        if ($upload->small_path !== null) {
            $smallPath = 'site-settings/'.$filename.'-small.webp';
            $this->copyBetweenDisks('s3', $upload->small_path, 'public', $smallPath);
        }

        Storage::disk($upload->processed_disk)->delete($upload->processed_path);
        if ($upload->small_path !== null) {
            Storage::disk('s3')->delete($upload->small_path);
        }
        $upload->delete();

        return ['path' => $path, 'small_path' => $smallPath];
    }

    private function copyBetweenDisks(
        string $sourceDisk,
        string $sourcePath,
        string $destinationDisk,
        string $destinationPath,
    ): void {
        $stream = Storage::disk($sourceDisk)->readStream($sourcePath);

        if (! is_resource($stream)) {
            throw new RuntimeException('Unable to read the processed image.');
        }

        try {
            if (! Storage::disk($destinationDisk)->put($destinationPath, $stream)) {
                throw new RuntimeException('Unable to store the processed image.');
            }
        } finally {
            fclose($stream);
        }
    }

    private function siteSettingField(string $purpose): string
    {
        return match ($purpose) {
            'site-logo' => 'logo_upload_id',
            'site-favicon' => 'favicon_upload_id',
            default => 'hero_image_upload_id',
        };
    }
}
