<?php

use App\Jobs\ProcessTemporaryImageUpload;
use App\Models\TemporaryImageUpload;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;

test('image processing is queued and only optimized webp data is staged in s3', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Queue::fake();

    $user = User::factory()->create();
    $response = $this->actingAs($user)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'gallery',
            'image' => UploadedFile::fake()->image('farm-landscape.jpg', 1800, 1200),
        ])
        ->assertAccepted();

    $uploadId = $response->json('id');
    $upload = TemporaryImageUpload::query()->findOrFail($uploadId);

    Queue::assertPushedOn('image-processing', ProcessTemporaryImageUpload::class);
    expect($upload->status)->toBe('processing')
        ->and(Storage::disk('local')->exists($upload->source_path))->toBeTrue()
        ->and(Storage::disk('s3')->allFiles())->toBe([]);

    (new ProcessTemporaryImageUpload($upload->id))->handle();

    $upload->refresh();
    $optimizedPath = 'temporary-image-uploads/'.$upload->id.'/optimized.webp';
    $optimizedContents = Storage::disk('s3')->get($optimizedPath);

    expect($upload->status)->toBe('ready')
        ->and($upload->processed_disk)->toBe('s3')
        ->and($upload->processed_path)->toBe($optimizedPath)
        ->and(getimagesizefromstring($optimizedContents))->toMatchArray([0 => 1200, 1 => 800]);

    Storage::disk('local')->assertMissing($upload->source_path);
    expect(Storage::disk('s3')->allFiles())->toBe([$optimizedPath]);
});
