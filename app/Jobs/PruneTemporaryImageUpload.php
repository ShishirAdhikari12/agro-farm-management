<?php

namespace App\Jobs;

use App\Models\TemporaryImageUpload as TemporaryImageUploadModel;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class PruneTemporaryImageUpload implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $uploadId) {}

    public function handle(): void
    {
        $upload = TemporaryImageUploadModel::query()->find($this->uploadId);

        if ($upload === null || $upload->consumed_at !== null) {
            return;
        }

        Storage::disk('local')->delete($upload->source_path);

        if ($upload->processed_disk !== null && $upload->processed_path !== null) {
            Storage::disk($upload->processed_disk)->delete($upload->processed_path);
        }

        if ($upload->processed_disk === 's3' && $upload->small_path !== null) {
            Storage::disk('s3')->delete($upload->small_path);
        }

        $upload->delete();
    }
}
