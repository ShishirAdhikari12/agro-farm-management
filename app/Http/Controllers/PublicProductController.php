<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class PublicProductController extends Controller
{
    public function index(): Response
    {
        $search = request()->string('search')->trim()->toString();
        $categorySlug = request()->string('category')->toString();

        $products = Product::query()
            ->where('status', 'published')
            ->with(['category:id,name,slug', 'images.media'])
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
            ->withQueryString()
            ->through(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'short_description' => $product->short_description,
                'price' => $product->price,
                'currency' => $product->currency,
                'availability_status' => $product->availability_status,
                'category' => $product->category?->name,
                'image' => $this->imageUrl($product->images->first()),
            ]);

        return Inertia::render('public/products/Index', [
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

    public function show(Product $product): Response
    {
        abort_unless($product->status === 'published', 404);

        $product->load(['category:id,name,slug', 'images.media']);

        $recommendations = Product::query()
            ->where('status', 'published')
            ->whereKeyNot($product->id)
            ->where(function ($query) use ($product): void {
                $query->where('featured', true);

                if ($product->category_id !== null) {
                    $query->orWhere('category_id', $product->category_id);
                }
            })
            ->with(['category:id,name,slug', 'images.media'])
            ->orderByDesc('featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get()
            ->map(fn (Product $recommendation): array => [
                'id' => $recommendation->id,
                'name' => $recommendation->name,
                'slug' => $recommendation->slug,
                'short_description' => $recommendation->short_description,
                'price' => $recommendation->price,
                'currency' => $recommendation->currency,
                'category' => $recommendation->category?->name,
                'image' => $this->imageUrl($recommendation->images->first()),
            ]);

        return Inertia::render('public/products/Show', [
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
                'images' => $product->images->map(fn (ProductImage $image): array => [
                    'id' => $image->id,
                    'src' => $this->imageUrl($image),
                    'thumbnail' => $this->imageUrl($image, 'thumbnail'),
                    'alt_text' => $image->alt_text,
                ])->all(),
            ],
            'recommendations' => $recommendations,
        ]);
    }

    private function imageUrl(?ProductImage $image, string $conversion = ''): ?string
    {
        if ($image === null) {
            return null;
        }

        /** @var Media|null $media */
        $media = $image->getFirstMedia('images');

        return $media?->getUrl($conversion);
    }
}
