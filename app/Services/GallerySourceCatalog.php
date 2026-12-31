<?php

namespace App\Services;

use App\Models\BlogPost;
use App\Models\LivestockImage;
use App\Models\ProductImage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use LogicException;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class GallerySourceCatalog
{
    public function __construct(private GalleryImagePresenter $images) {}

    /**
     * @param  array<int, int>  $selectedMediaIds
     */
    public function paginate(string $sourceType, string $search, array $selectedMediaIds): LengthAwarePaginator
    {
        return $this->sourceQuery($sourceType, $search)
            ->orderBy('id')
            ->paginate(24)
            ->withQueryString()
            ->through(fn (Media $media): array => [
                ...$this->sourceData($media, $sourceType),
                ...$this->images->present($media),
                'media_id' => $media->getKey(),
                'selected' => in_array((int) $media->getKey(), $selectedMediaIds, true),
            ]);
    }

    /**
     * @param  array<int, int>  $mediaIds
     * @return Collection<int, Media>
     */
    public function eligibleMedia(string $sourceType, array $mediaIds): Collection
    {
        return $this->sourceQuery($sourceType, '')
            ->whereKey($mediaIds)
            ->get();
    }

    /**
     * @return array{source_type: string, source_id: int, title: string, description: ?string, category: string, source_label: string}
     */
    public function sourceData(Media $media, string $sourceType): array
    {
        $sourceModel = $media->model;

        if ($sourceType === 'product' && $sourceModel instanceof ProductImage) {
            $product = $sourceModel->product;

            if ($product === null) {
                throw new LogicException('A selected product image has no product.');
            }

            return [
                'source_type' => 'product',
                'source_id' => $product->getKey(),
                'title' => $sourceModel->alt_text ?: $product->name,
                'description' => $product->short_description ?: $product->description,
                'category' => $product->category?->name ?: 'Products',
                'source_label' => $product->name,
            ];
        }

        if ($sourceType === 'livestock' && $sourceModel instanceof LivestockImage) {
            $livestock = $sourceModel->livestock;

            if ($livestock === null) {
                throw new LogicException('A selected livestock image has no livestock item.');
            }

            return [
                'source_type' => 'livestock',
                'source_id' => $livestock->getKey(),
                'title' => $sourceModel->alt_text ?: $livestock->name,
                'description' => $livestock->description,
                'category' => $livestock->category?->name ?: 'Livestock',
                'source_label' => $livestock->name,
            ];
        }

        if ($sourceType === 'blog' && $sourceModel instanceof BlogPost) {
            return [
                'source_type' => 'blog',
                'source_id' => $sourceModel->getKey(),
                'title' => $sourceModel->title,
                'description' => $sourceModel->excerpt,
                'category' => 'News',
                'source_label' => $sourceModel->title,
            ];
        }

        throw new LogicException('The selected media does not match its gallery source type.');
    }

    private function sourceQuery(string $sourceType, string $search): Builder
    {
        $searchTerm = trim($search);

        return match ($sourceType) {
            'product' => Media::query()
                ->where('model_type', ProductImage::class)
                ->where('collection_name', 'images')
                ->whereHasMorph('model', [ProductImage::class], function (Builder $query) use ($searchTerm): void {
                    $query->whereHas('product', function (Builder $productQuery) use ($searchTerm): void {
                        $productQuery->where('status', 'published')
                            ->when($searchTerm !== '', fn (Builder $query): Builder => $query->where('name', 'like', "%{$searchTerm}%"));
                    });
                })
                ->with([
                    'model:id,product_id,alt_text',
                    'model.product:id,name,short_description,description,category_id',
                    'model.product.category:id,name',
                ]),
            'livestock' => Media::query()
                ->where('model_type', LivestockImage::class)
                ->where('collection_name', 'images')
                ->whereHasMorph('model', [LivestockImage::class], function (Builder $query) use ($searchTerm): void {
                    $query->whereHas('livestock', function (Builder $livestockQuery) use ($searchTerm): void {
                        $livestockQuery->where('status', 'published')
                            ->when($searchTerm !== '', fn (Builder $query): Builder => $query->where('name', 'like', "%{$searchTerm}%"));
                    });
                })
                ->with([
                    'model:id,livestock_id,alt_text',
                    'model.livestock:id,name,description,livestock_category_id',
                    'model.livestock.category:id,name',
                ]),
            'blog' => Media::query()
                ->whereIn('model_type', [BlogPost::class, 'blog'])
                ->whereIn('collection_name', ['featured_image', 'content_images'])
                ->whereHasMorph('model', [BlogPost::class], function (Builder $query) use ($searchTerm): void {
                    $query->where('status', BlogPost::STATUS_PUBLISHED)
                        ->when($searchTerm !== '', fn (Builder $query): Builder => $query->where('title', 'like', "%{$searchTerm}%"));
                })
                ->with('model:id,title,excerpt'),
            default => throw ValidationException::withMessages([
                'source_type' => 'Select product, livestock, or news images.',
            ]),
        };
    }
}
