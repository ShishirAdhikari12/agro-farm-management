<?php

namespace App\Services;

use App\Models\BlogPost;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class GalleryImagePresenter
{
    /**
     * @return array{image_url: string, thumbnail_url: string, large_url: string, srcset: ?string}
     */
    public function present(Media $media): array
    {
        $responsiveConversions = [
            'small' => 400,
            'medium' => 800,
            'large' => 1200,
        ];

        $srcset = collect($responsiveConversions)
            ->filter(fn (int $width, string $conversion): bool => $media->hasGeneratedConversion($conversion))
            ->map(fn (int $width, string $conversion): string => $media->getUrl($conversion).' '.$width.'w')
            ->implode(', ');

        return [
            'image_url' => $media->getAvailableUrl(['small', 'medium', 'large', 'thumbnail']),
            'thumbnail_url' => $media->getAvailableUrl(['thumbnail', 'small', 'medium', 'large']),
            'large_url' => $media->getAvailableUrl(['large', 'medium', 'small']),
            'srcset' => $srcset !== '' ? $srcset : null,
        ];
    }

    /**
     * @return array{
     *     id: int,
     *     title: string,
     *     description: ?string,
     *     category: string,
     *     source_type: string,
     *     source_type_label: string,
     *     source_name: string,
     *     source_url: ?string,
     *     is_pinned: bool,
     *     pin_order: ?int,
     *     display_order: int,
     *     image_url: ?string,
     *     thumbnail_url: ?string,
     *     large_url: ?string,
     *     srcset: ?string
     * }
     */
    public function presentItem(GalleryItem $item): array
    {
        $source = $item->source;
        [$sourceTypeLabel, $sourceName, $sourceUrl] = match (true) {
            $source instanceof Product => [
                'Product',
                $source->name,
                route('products.show', ['product' => $source->slug]),
            ],
            $source instanceof Livestock => [
                'Livestock',
                $source->name,
                route('livestock.show', ['livestock' => $source->slug]),
            ],
            $source instanceof BlogPost => [
                'News',
                $source->title,
                route('news.show', ['blogPost' => $source->slug]),
            ],
            $item->source_type === 'upload' => ['Farm upload', 'Admin upload', null],
            default => ['Unavailable source', 'Source no longer available', null],
        };
        $media = $item->imageMedia();
        $image = $media !== null ? $this->present($media) : null;

        return [
            'id' => $item->id,
            'title' => $item->title,
            'description' => $item->description,
            'category' => $item->category,
            'source_type' => $item->source_type,
            'source_type_label' => $sourceTypeLabel,
            'source_name' => $sourceName,
            'source_url' => $sourceUrl,
            'is_pinned' => $item->is_pinned,
            'pin_order' => $item->pin_order,
            'display_order' => $item->display_order,
            'image_url' => $image['image_url'] ?? null,
            'thumbnail_url' => $image['thumbnail_url'] ?? null,
            'large_url' => $image['large_url'] ?? null,
            'srcset' => $image['srcset'] ?? null,
        ];
    }
}
