<?php

namespace App\Services;

use App\Models\GalleryItem;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class ManageGalleryItems
{
    public function __construct(
        private GallerySourceCatalog $sources,
        private TemporaryImageUploadService $uploads,
    ) {}

    /**
     * @param  array<int, int>  $mediaIds
     */
    public function addSources(string $sourceType, array $mediaIds): int
    {
        return DB::transaction(function () use ($sourceType, $mediaIds): int {
            $media = $this->sources->eligibleMedia($sourceType, $mediaIds);

            if ($media->count() !== count(array_unique($mediaIds))) {
                throw ValidationException::withMessages([
                    'media_ids' => 'Some selected images are no longer available for the gallery.',
                ]);
            }

            $nextOrder = (int) (GalleryItem::query()->max('display_order') ?? -1) + 1;
            $addedCount = 0;

            foreach ($media as $sourceMedia) {
                $item = GalleryItem::query()->firstOrCreate(
                    ['source_media_id' => $sourceMedia->getKey()],
                    [
                        ...$this->sources->sourceData($sourceMedia, $sourceType),
                        'display_order' => $nextOrder,
                    ],
                );

                if ($item->wasRecentlyCreated) {
                    $nextOrder++;
                    $addedCount++;
                }
            }

            return $addedCount;
        });
    }

    /**
     * @param  array{title: string, description: ?string, category: string}  $attributes
     */
    public function storeUpload(array $attributes, string $uploadId, User $user): GalleryItem
    {
        $this->uploads->readyUploads([$uploadId], $user, 'gallery');

        $galleryItem = GalleryItem::query()->create([
            ...$attributes,
            'source_type' => 'upload',
            'source_id' => null,
            'source_media_id' => null,
            'is_pinned' => false,
            'pin_order' => null,
            'display_order' => (int) (GalleryItem::query()->max('display_order') ?? -1) + 1,
        ]);

        try {
            $this->uploads->attach($uploadId, $user, 'gallery', $galleryItem, 'image', 'gallery-image.webp');
        } catch (Throwable $exception) {
            $galleryItem->clearMediaCollection('image');
            $galleryItem->delete();

            throw $exception;
        }

        return $galleryItem;
    }

    /**
     * @param  array{title: string, description: ?string, category: string, display_order: int, is_pinned: bool, pin_order: ?int}  $attributes
     */
    public function update(GalleryItem $galleryItem, array $attributes): void
    {
        DB::transaction(function () use ($galleryItem, $attributes): void {
            $this->lockPinnedItems();
            $galleryItem->refresh();
            $isPinned = $attributes['is_pinned'];
            $pinnedItems = GalleryItem::query()
                ->where('is_pinned', true)
                ->whereKeyNot($galleryItem->getKey())
                ->orderBy('pin_order')
                ->orderBy('id')
                ->pluck('id')
                ->map(fn ($id): int => (int) $id)
                ->all();

            if ($isPinned && ! $galleryItem->is_pinned && count($pinnedItems) >= 3) {
                throw ValidationException::withMessages([
                    'is_pinned' => 'Maximum 3 pinned images allowed. Unpin another image first.',
                ]);
            }

            if ($isPinned) {
                $requestedOrder = $attributes['pin_order'] ?? 1;
                $insertIndex = min(max($requestedOrder - 1, 0), count($pinnedItems));
                array_splice($pinnedItems, $insertIndex, 0, [(int) $galleryItem->getKey()]);
                $assignedOrder = null;

                foreach ($pinnedItems as $index => $pinnedItemId) {
                    GalleryItem::query()
                        ->whereKey($pinnedItemId)
                        ->update(['pin_order' => $index + 1]);

                    if ($pinnedItemId === $galleryItem->getKey()) {
                        $assignedOrder = $index + 1;
                    }
                }

                $attributes['pin_order'] = $assignedOrder;
            } elseif ($galleryItem->is_pinned) {
                $galleryItem->update([
                    'is_pinned' => false,
                    'pin_order' => null,
                ]);

                $this->compactPinnedOrders();
            }

            $galleryItem->update([
                ...$attributes,
                'pin_order' => $isPinned ? $attributes['pin_order'] : null,
            ]);
        });
    }

    public function delete(GalleryItem $galleryItem): void
    {
        DB::transaction(function () use ($galleryItem): void {
            $this->lockPinnedItems();
            $galleryItem->refresh();
            $wasPinned = $galleryItem->is_pinned;
            $galleryItem->delete();

            if ($wasPinned) {
                $this->compactPinnedOrders();
            }
        });
    }

    private function lockPinnedItems(): void
    {
        $lock = DB::table('gallery_pin_locks')
            ->where('id', 1)
            ->lockForUpdate()
            ->first();

        if ($lock === null) {
            throw new RuntimeException('The gallery pin-capacity lock is missing.');
        }
    }

    private function compactPinnedOrders(): void
    {
        $pinnedItemIds = GalleryItem::query()
            ->where('is_pinned', true)
            ->orderBy('pin_order')
            ->orderBy('id')
            ->pluck('id');

        foreach ($pinnedItemIds as $index => $pinnedItemId) {
            GalleryItem::query()
                ->whereKey($pinnedItemId)
                ->update(['pin_order' => $index + 1]);
        }
    }
}
