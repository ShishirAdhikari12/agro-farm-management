<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Services\GalleryImagePresenter;
use App\Services\SeoMetadata;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class PublicGalleryController extends Controller
{
    public function index(
        GalleryImagePresenter $presenter,
        SeoMetadata $seoMetadata,
    ): Response {
        $items = GalleryItem::query()
            ->publiclyAvailable()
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
            ->orderByDesc('is_pinned')
            ->orderBy('pin_order')
            ->orderBy('display_order')
            ->orderBy('id')
            ->paginate(24)
            ->withQueryString();

        $seoImage = null;

        foreach ($items->getCollection() as $item) {
            $seoImage = $presenter->presentItem($item)['large_url'];

            if ($seoImage !== null) {
                break;
            }
        }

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
            'seo' => $seoMetadata->build(
                title: 'Gallery',
                descriptionSources: ['View photos of our farm, products, livestock, and activities.'],
                imageUrl: $seoImage,
                canonicalUrl: route('gallery.index'),
            ),
            'items' => $items,
        ]);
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

        $relatedItems = GalleryItem::query()
            ->publiclyAvailable()
            ->where(function (Builder $query) use ($sourceIdsByType): void {
                foreach ($sourceIdsByType as $sourceType => $sourceIds) {
                    $query->orWhere(function (Builder $sourceQuery) use ($sourceType, $sourceIds): void {
                        $sourceQuery->where('source_type', $sourceType)
                            ->whereIn('source_id', $sourceIds);
                    });
                }
            })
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
            ->orderByDesc('is_pinned')
            ->orderBy('pin_order')
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        return $relatedItems->groupBy(fn (GalleryItem $item): string => $item->source_type.':'.$item->source_id);
    }
}
