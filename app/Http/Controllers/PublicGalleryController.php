<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Services\GalleryImagePresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class PublicGalleryController extends Controller
{
    public function index(GalleryImagePresenter $presenter): Response
    {
        $items = $this->publicItemsQuery()
            ->with(['source', 'sourceMedia', 'media'])
            ->orderByDesc('is_pinned')
            ->orderBy('pin_order')
            ->orderBy('display_order')
            ->orderBy('id')
            ->paginate(24)
            ->withQueryString();

        $relatedBySource = $this->relatedItems($items->getCollection());

        $items->through(function (GalleryItem $item) use ($presenter, $relatedBySource): array {
            $sourceKey = $item->source_type.':'.$item->source_id;

            return [
                ...$presenter->presentItem($item),
                'related_images' => $relatedBySource
                    ->get($sourceKey, collect())
                    ->reject(fn (GalleryItem $related): bool => $related->is($item))
                    ->take(6)
                    ->map(fn (GalleryItem $related): array => $presenter->presentItem($related))
                    ->values()
                    ->all(),
            ];
        });

        return Inertia::render('public/Gallery', [
            'items' => $items,
        ]);
    }

    private function publicItemsQuery(): Builder
    {
        return GalleryItem::query()
            ->whereNotNull('source_media_id')
            ->where(function (Builder $query): void {
                $query->where(function (Builder $uploadQuery): void {
                    $uploadQuery->where('source_type', 'upload')
                        ->whereHas('media');
                })
                    ->orWhere(function (Builder $productQuery): void {
                        $productQuery->where('source_type', 'product')
                            ->whereHasMorph('source', [Product::class], fn (Builder $query) => $query->where('status', 'published'));
                    })
                    ->orWhere(function (Builder $livestockQuery): void {
                        $livestockQuery->where('source_type', 'livestock')
                            ->whereHasMorph('source', [Livestock::class], fn (Builder $query) => $query->where('status', 'published'));
                    })
                    ->orWhere(function (Builder $blogQuery): void {
                        $blogQuery->where('source_type', 'blog')
                            ->whereHasMorph('source', [BlogPost::class], fn (Builder $query) => $query->where('status', BlogPost::STATUS_PUBLISHED));
                    });
            });
    }

    /**
     * @param  Collection<int, GalleryItem>  $items
     * @return Collection<string, Collection<int, GalleryItem>>
     */
    private function relatedItems(Collection $items): Collection
    {
        $sourceIdsByType = $items
            ->filter(fn (GalleryItem $item): bool => $item->source_id !== null && $item->source_type !== 'upload')
            ->groupBy('source_type')
            ->map(fn (Collection $sourceItems): array => $sourceItems->pluck('source_id')->unique()->all());

        if ($sourceIdsByType->isEmpty()) {
            return collect();
        }

        $relatedItems = $this->publicItemsQuery()
            ->where(function (Builder $query) use ($sourceIdsByType): void {
                foreach ($sourceIdsByType as $sourceType => $sourceIds) {
                    $query->orWhere(function (Builder $sourceQuery) use ($sourceType, $sourceIds): void {
                        $sourceQuery->where('source_type', $sourceType)
                            ->whereIn('source_id', $sourceIds);
                    });
                }
            })
            ->with(['source', 'sourceMedia', 'media'])
            ->orderByDesc('is_pinned')
            ->orderBy('pin_order')
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        return $relatedItems->groupBy(fn (GalleryItem $item): string => $item->source_type.':'.$item->source_id);
    }
}
