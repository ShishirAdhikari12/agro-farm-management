<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Services\GalleryImagePresenter;
use App\Services\SeoMetadata;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Inertia\Inertia;
use Inertia\Response;

class PublicProductController extends Controller
{
    public function index(
        GalleryImagePresenter $imagePresenter,
        SeoMetadata $seoMetadata,
    ): Response {
        $search = request()->string('search')->trim()->toString();
        $categorySlug = request()->string('category')->toString();

        $productPage = Product::query()
            ->select([
                'id',
                'category_id',
                'name',
                'slug',
                'short_description',
                'price',
                'currency',
                'availability_status',
            ])
            ->where('status', 'published')
            ->with([
                'category:id,name,slug',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'product_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('short_description', 'like', "%{$search}%");
                });
            })
            ->when($categorySlug !== '', fn ($query) => $query->whereHas(
                'category',
                fn ($categoryQuery) => $categoryQuery->where('slug', $categorySlug),
            ))
            ->orderByDesc('featured')
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(12)
            ->withQueryString();

        $seoImage = null;

        foreach ($productPage->getCollection() as $product) {
            $media = $product->images->first()?->getFirstMedia('images');

            if ($media !== null) {
                $seoImage = $media->getUrl('large');
                break;
            }
        }

        $products = $productPage->through(function (Product $product) use ($imagePresenter): array {
            $media = $product->images->first()?->getFirstMedia('images');
            $image = $media !== null ? $imagePresenter->present($media) : null;

            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'short_description' => $product->short_description,
                'price' => $product->price,
                'currency' => $product->currency,
                'availability_status' => $product->availability_status,
                'category' => $product->category?->name,
                'image' => $image['image_url'] ?? null,
                'image_srcset' => $image['srcset'] ?? null,
            ];
        });

        return Inertia::render('public/products/Index', [
            'seo' => $seoMetadata->build(
                title: 'Products',
                descriptionSources: ['Explore fresh agricultural products available from our farm.'],
                imageUrl: $seoImage,
                canonicalUrl: route('products.index'),
            ),
            'products' => $products,
            'categories' => Category::query()
                ->whereHas('products', fn ($query) => $query->where('status', 'published'))
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name', 'slug']),
            'filters' => [
                'search' => $search,
                'category' => $categorySlug,
            ],
        ]);
    }

    public function show(
        Product $product,
        GalleryImagePresenter $imagePresenter,
        SeoMetadata $seoMetadata,
    ): Response {
        abort_unless($product->status === 'published', 404);

        $product->load([
            'category:id,name,slug',
            'images' => fn (HasMany $query) => $query
                ->select(['id', 'product_id', 'sort_order', 'alt_text'])
                ->with('media'),
        ]);

        $recommendations = Product::query()
            ->select([
                'id',
                'category_id',
                'name',
                'slug',
                'short_description',
                'price',
                'currency',
            ])
            ->where('status', 'published')
            ->whereKeyNot($product->id)
            ->where(function ($query) use ($product): void {
                $query->where('featured', true);

                if ($product->category_id !== null) {
                    $query->orWhere('category_id', $product->category_id);
                }
            })
            ->with([
                'category:id,name,slug',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'product_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->orderByDesc('featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get()
            ->map(function (Product $recommendation) use ($imagePresenter): array {
                $media = $recommendation->images->first()?->getFirstMedia('images');
                $image = $media !== null ? $imagePresenter->present($media) : null;

                return [
                    'id' => $recommendation->id,
                    'name' => $recommendation->name,
                    'slug' => $recommendation->slug,
                    'short_description' => $recommendation->short_description,
                    'price' => $recommendation->price,
                    'currency' => $recommendation->currency,
                    'category' => $recommendation->category?->name,
                    'image' => $image['image_url'] ?? null,
                    'image_srcset' => $image['srcset'] ?? null,
                ];
            });

        $seo = $seoMetadata->build(
            title: $product->name,
            customTitle: $product->seo_title,
            customDescription: $product->seo_description,
            descriptionSources: [$product->short_description, $product->description],
            keywords: $product->seo_keywords,
            imageUrl: $product->images
                ->first(fn (ProductImage $image): bool => $image->getFirstMedia('images') !== null)
                ?->getFirstMedia('images')
                ?->getUrl('large'),
            canonicalUrl: route('products.show', ['product' => $product->slug]),
        );
        $seo['og_type'] = 'product';
        $seo['structured_data'][] = $seoMetadata->productSchema(
            $product->name,
            $seo['description'],
            $seo['image_url'],
            $seo['canonical_url'],
        );

        return Inertia::render('public/products/Show', [
            'seo' => $seo,
            'product' => [
                ...$product->only([
                    'id',
                    'name',
                    'slug',
                    'short_description',
                    'description',
                    'price',
                    'currency',
                    'availability_status',
                ]),
                'inquiry_url' => route('products.inquiries.store', [
                    'product' => $product->slug,
                ]),
                'category' => $product->category?->only(['name', 'slug']),
                'images' => $product->images->map(function (ProductImage $image) use ($imagePresenter): array {
                    $media = $image->getFirstMedia('images');
                    $imageData = $media !== null ? $imagePresenter->present($media) : null;

                    return [
                        'id' => $image->id,
                        'src' => $imageData['large_url'] ?? null,
                        'thumbnail' => $imageData['thumbnail_url'] ?? null,
                        'srcset' => $imageData['srcset'] ?? null,
                        'alt_text' => $image->alt_text,
                    ];
                })->all(),
            ],
            'recommendations' => $recommendations,
        ]);
    }
}
