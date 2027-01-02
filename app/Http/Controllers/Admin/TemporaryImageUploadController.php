<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTemporaryImageUploadRequest;
use App\Jobs\ProcessTemporaryImageUpload;
use App\Jobs\PruneTemporaryImageUpload;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\TemporaryImageUpload;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class TemporaryImageUploadController extends Controller
{
    public function store(StoreTemporaryImageUploadRequest $request): JsonResponse
    {
        $data = $request->validated();
        $image = $data['image'];
        $targetId = isset($data['target_id']) ? (int) $data['target_id'] : null;
        $id = (string) Str::uuid();
        $sourcePath = $image->storeAs('temporary-image-uploads/'.$id, 'original', 'local');

        if (! is_string($sourcePath)) {
            throw new RuntimeException('Unable to stage the uploaded image.');
        }

        $expiresAt = now()->addDay();
        $userId = $request->user()->getKey();
        $processingQueue = app()->environment('local')
            ? 'image-processing-local'
            : 'image-processing';

        try {
            $upload = DB::transaction(function () use ($data, $expiresAt, $id, $image, $sourcePath, $targetId, $userId): TemporaryImageUpload {
                if ($targetId !== null) {
                    if ($data['purpose'] === 'product') {
                        Product::query()->lockForUpdate()->findOrFail($targetId);
                    } else {
                        Livestock::query()->lockForUpdate()->findOrFail($targetId);
                    }
                }

                return TemporaryImageUpload::query()->create([
                    'id' => $id,
                    'user_id' => $userId,
                    'purpose' => $data['purpose'],
                    'target_type' => $targetId === null ? null : $data['purpose'],
                    'target_id' => $targetId,
                    'original_name' => Str::limit($image->getClientOriginalName(), 255, ''),
                    'source_path' => $sourcePath,
                    'status' => 'processing',
                    'expires_at' => $expiresAt,
                ]);
            });

            ProcessTemporaryImageUpload::dispatch($upload->id)
                ->onConnection('database')
                ->onQueue($processingQueue);
            PruneTemporaryImageUpload::dispatch($upload->id)
                ->onConnection('database')
                ->onQueue($processingQueue)
                ->delay($expiresAt);
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($sourcePath);
            if (isset($upload)) {
                $upload->delete();
            }

            throw $exception;
        }

        return response()->json([
            'id' => $upload->id,
            'status' => $upload->status,
        ], 202);
    }

    public function show(TemporaryImageUpload $temporaryImageUpload): JsonResponse
    {
        abort_unless(
            $temporaryImageUpload->user_id === request()->user()->getKey(),
            404,
        );

        return response()->json([
            'id' => $temporaryImageUpload->id,
            'status' => $temporaryImageUpload->status,
            'error' => $temporaryImageUpload->error_message,
            'attached_image_id' => $temporaryImageUpload->target_image_id,
            'url' => $temporaryImageUpload->result_url
                ?? ($temporaryImageUpload->status === 'ready'
                && $temporaryImageUpload->processed_disk !== null
                && $temporaryImageUpload->processed_path !== null
                    ? Storage::disk($temporaryImageUpload->processed_disk)->url($temporaryImageUpload->processed_path)
                    : null),
        ]);
    }
}
