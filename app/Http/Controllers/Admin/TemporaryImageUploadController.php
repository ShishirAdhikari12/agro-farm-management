<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTemporaryImageUploadRequest;
use App\Jobs\ProcessTemporaryImageUpload;
use App\Jobs\PruneTemporaryImageUpload;
use App\Models\TemporaryImageUpload;
use Illuminate\Http\JsonResponse;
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
        $id = (string) Str::uuid();
        $sourcePath = $image->storeAs('temporary-image-uploads/'.$id, 'original', 'local');

        if (! is_string($sourcePath)) {
            throw new RuntimeException('Unable to stage the uploaded image.');
        }

        $expiresAt = now()->addDay();
        $upload = TemporaryImageUpload::query()->create([
            'id' => $id,
            'user_id' => $request->user()->getKey(),
            'purpose' => $data['purpose'],
            'original_name' => Str::limit($image->getClientOriginalName(), 255, ''),
            'source_path' => $sourcePath,
            'status' => 'processing',
            'expires_at' => $expiresAt,
        ]);

        try {
            ProcessTemporaryImageUpload::dispatch($upload->id)
                ->onConnection('database')
                ->onQueue('image-processing');
            PruneTemporaryImageUpload::dispatch($upload->id)
                ->onConnection('database')
                ->onQueue('image-processing')
                ->delay($expiresAt);
        } catch (Throwable $exception) {
            Storage::disk('local')->delete($sourcePath);
            $upload->delete();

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
            'url' => $temporaryImageUpload->status === 'ready'
                && $temporaryImageUpload->processed_disk !== null
                && $temporaryImageUpload->processed_path !== null
                    ? Storage::disk($temporaryImageUpload->processed_disk)->url($temporaryImageUpload->processed_path)
                    : null,
        ]);
    }
}
