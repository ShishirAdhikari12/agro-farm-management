<?php

namespace App\Services;

use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class SearchService
{
    private const int RESULTS_PER_PAGE = 6;

    public function __construct(private GalleryImagePresenter $imagePresenter) {}

    /**
     * @return array{
     *     products: LengthAwarePaginator|null,
     *     livestock: LengthAwarePaginator|null,
     *     news: LengthAwarePaginator|null,
     *     total_results: int
     * }
     */
    public function search(string $query): array
    {
        $query = trim($query);

        if ($query === '') {
            return [
                'products' => null,
                'livestock' => null,
                'news' => null,
                'total_results' => 0,
            ];
        }

        $pattern = '%'.mb_strtolower($query).'%';

        $products = Product::query()
            ->where('status', 'published')
            ->where(function (Builder $builder) use ($pattern): void {
                $builder->whereRaw('LOWER(name) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(short_description) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$pattern]);
            })
            ->select(['id', 'name', 'slug', 'short_description', 'description', 'published_at'])
            ->with([
                'images' => fn (HasMany $builder) => $builder
                    ->select(['id', 'product_id', 'sort_order'])
                    ->limit(1)
                    ->with(['media' => fn (MorphMany $mediaQuery) => $mediaQuery
                        ->where('collection_name', 'images')]),
            ])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(
                self::RESULTS_PER_PAGE,
                ['id', 'name', 'slug', 'short_description', 'description', 'published_at'],
                'products_page',
            )
            ->withQueryString()
            ->through(fn (Product $product): array => [
                'id' => (int) $product->getKey(),
                'title' => $product->name,
                'description' => $this->excerpt($product->short_description ?: $product->description),
                'thumbnail_url' => $this->thumbnail(
                    $product->images->first()?->getFirstMedia('images'),
                ),
                'url' => route('products.show', ['product' => $product->slug]),
            ]);

        $livestock = Livestock::query()
            ->where('status', 'published')
            ->where(function (Builder $builder) use ($pattern): void {
                $builder->whereRaw('LOWER(name) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(description) LIKE ?', [$pattern]);
            })
            ->select(['id', 'name', 'slug', 'description', 'published_at'])
            ->with([
                'images' => fn (HasMany $builder) => $builder
                    ->select(['id', 'livestock_id', 'sort_order'])
                    ->limit(1)
                    ->with(['media' => fn (MorphMany $mediaQuery) => $mediaQuery
                        ->where('collection_name', 'images')]),
            ])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(
                self::RESULTS_PER_PAGE,
                ['id', 'name', 'slug', 'description', 'published_at'],
                'livestock_page',
            )
            ->withQueryString()
            ->through(fn (Livestock $animal): array => [
                'id' => (int) $animal->getKey(),
                'title' => $animal->name,
                'description' => $this->excerpt($animal->description),
                'thumbnail_url' => $this->thumbnail(
                    $animal->images->first()?->getFirstMedia('images'),
                ),
                'url' => route('livestock.show', ['livestock' => $animal->slug]),
            ]);

        $news = BlogPost::query()
            ->published()
            ->where(function (Builder $builder) use ($pattern): void {
                $builder->whereRaw('LOWER(title) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(excerpt) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(content) LIKE ?', [$pattern]);
            })
            ->select(['id', 'title', 'slug', 'excerpt', 'published_at'])
            ->with(['media' => fn (MorphMany $builder) => $builder
                ->where('collection_name', 'featured_image')])
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate(
                self::RESULTS_PER_PAGE,
                ['id', 'title', 'slug', 'excerpt', 'published_at'],
                'news_page',
            )
            ->withQueryString()
            ->through(fn (BlogPost $post): array => [
                'id' => (int) $post->getKey(),
                'title' => $post->title,
                'description' => $this->excerpt($post->excerpt),
                'thumbnail_url' => $this->thumbnail($post->getFirstMedia('featured_image')),
                'url' => route('news.show', ['blogPost' => $post->slug]),
            ]);

        return [
            'products' => $products,
            'livestock' => $livestock,
            'news' => $news,
            'total_results' => $products->total() + $livestock->total() + $news->total(),
        ];
    }

    private function excerpt(?string $text): string
    {
        return Str::limit(trim(strip_tags($text ?? '')), 180);
    }

    private function thumbnail(?Media $media): ?string
    {
        return $media === null
            ? null
            : $this->imagePresenter->present($media)['thumbnail_url'];
    }
}
