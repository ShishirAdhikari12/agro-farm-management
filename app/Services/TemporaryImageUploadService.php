<?php

namespace App\Services;

use App\Models\TemporaryImageUpload;
use App\Models\User;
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
