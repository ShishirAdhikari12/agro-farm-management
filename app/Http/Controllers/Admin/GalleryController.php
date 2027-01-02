<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterGalleryItemsRequest;
use App\Http\Requests\GallerySourcesRequest;
use App\Http\Requests\SaveGalleryItemRequest;
use App\Http\Requests\StoreGallerySourcesRequest;
use App\Http\Requests\StoreGalleryUploadRequest;
use App\Models\BlogPost;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Services\GalleryImagePresenter;
use App\Services\GallerySourceCatalog;
use App\Services\ManageGalleryItems;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    public function index(
        FilterGalleryItemsRequest $request,
        GalleryImagePresenter $presenter,
    ): Response {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');
        $sourceType = $filters['source_type'] ?? '';

        $items = GalleryItem::query()
            ->with([
                'source' => function (MorphTo $morphTo): void {
                    $morphTo->constrain([
                        Product::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
                        Livestock::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
                        BlogPost::class => fn (Builder $query) => $query->select(['id', 'title', 'slug']),
                    ]);
                },
                'sourceMedia',
                'media',
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $like = "%{$search}%";
                    $query->where('title', 'like', $like)
                        ->orWhere('description', 'like', $like)
                        ->orWhere('category', 'like', $like);
                });
            })
            ->when($sourceType !== '', fn ($query) => $query->where('source_type', $sourceType))
            ->orderByDesc('is_pinned')
            ->orderBy('pin_order')
            ->orderBy('display_order')
            ->orderBy('id')
            ->paginate(24)
            ->withQueryString()
            ->through(fn (GalleryItem $item): array => $presenter->presentItem($item));

        return Inertia::render('admin/gallery/Index', [
            'items' => $items,
            'filters' => [
                'search' => $search,
                'source_type' => $sourceType,
            ],
        ]);
    }

    public function sources(
        GallerySourcesRequest $request,
        GallerySourceCatalog $catalog,
    ): Response {
        $filters = $request->validated();
        $sourceType = $filters['source_type'] ?? 'product';
        $search = trim($filters['search'] ?? '');
        $selectedMediaIds = GalleryItem::query()
            ->where('source_type', $sourceType)
            ->whereNotNull('source_media_id')
            ->pluck('source_media_id')
            ->map(fn ($id): int => (int) $id)
            ->all();

        return Inertia::render('admin/gallery/Sources', [
            'sources' => $catalog->paginate($sourceType, $search, $selectedMediaIds),
            'selectedCount' => count($selectedMediaIds),
            'filters' => [
                'source_type' => $sourceType,
                'search' => $search,
            ],
        ]);
    }

    public function storeSources(
        StoreGallerySourcesRequest $request,
        ManageGalleryItems $manageGalleryItems,
    ): RedirectResponse {
        $data = $request->validated();
        $addedCount = $manageGalleryItems->addSources($data['source_type'], $data['media_ids']);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $addedCount > 0
                ? "{$addedCount} image(s) added to the gallery."
                : 'Those images are already in the gallery.',
        ]);

        return to_route('admin.gallery.index');
    }

    public function createUpload(): Response
    {
        return Inertia::render('admin/gallery/Upload');
    }

    public function storeUpload(
        StoreGalleryUploadRequest $request,
        ManageGalleryItems $manageGalleryItems,
    ): RedirectResponse {
        $data = $request->validated();
        $uploadId = $data['image_upload_id'] ?? null;
        unset($data['image_upload_id']);

        if (! is_string($uploadId)) {
            throw ValidationException::withMessages([
                'image_upload_id' => 'Choose a valid image to upload.',
            ]);
        }

        $user = $request->user();
        if ($user === null) {
            abort(401);
        }

        $galleryItem = $manageGalleryItems->storeUpload($data, $uploadId, $user);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Image added to the gallery.',
        ]);

        return to_route('admin.gallery.edit', $galleryItem);
    }

    public function edit(GalleryItem $galleryItem, GalleryImagePresenter $presenter): Response
    {
        $galleryItem->load([
            'source' => function (MorphTo $morphTo): void {
                $morphTo->constrain([
                    Product::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
                    Livestock::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
                    BlogPost::class => fn (Builder $query) => $query->select(['id', 'title', 'slug']),
                ]);
            },
            'sourceMedia',
            'media',
        ]);

        $usedPinOrders = GalleryItem::query()
            ->where('is_pinned', true)
            ->whereKeyNot($galleryItem->getKey())
            ->pluck('pin_order')
            ->map(fn ($order): int => (int) $order)
            ->all();
        $nextPinOrder = collect([1, 2, 3])
            ->first(fn (int $order): bool => ! in_array($order, $usedPinOrders, true)) ?? 1;

        return Inertia::render('admin/gallery/Edit', [
            'item' => $presenter->presentItem($galleryItem),
            'nextPinOrder' => $nextPinOrder,
        ]);
    }

    public function update(
        SaveGalleryItemRequest $request,
        GalleryItem $galleryItem,
        ManageGalleryItems $manageGalleryItems,
    ): RedirectResponse {
        $manageGalleryItems->update($galleryItem, $request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Gallery image updated.',
        ]);

        return to_route('admin.gallery.index');
    }

    public function destroy(
        GalleryItem $galleryItem,
        ManageGalleryItems $manageGalleryItems,
    ): RedirectResponse {
        $manageGalleryItems->delete($galleryItem);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Image removed from the gallery.',
        ]);

        return to_route('admin.gallery.index');
    }
}
