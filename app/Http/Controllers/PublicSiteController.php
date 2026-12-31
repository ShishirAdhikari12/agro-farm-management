<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Faq;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Models\Testimonial;
use App\Services\GalleryImagePresenter;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    public function home(GalleryImagePresenter $galleryImagePresenter): Response
    {
        $siteSettings = SiteSetting::query()->first()
            ?? new SiteSetting(['farm_name' => 'Sirjanshil']);

        return Inertia::render('public/Home', [
            'siteSettings' => [
                ...$siteSettings->toArray(),

                'logo' => $siteSettings->logoUrl(),
                'favicon' => $siteSettings->faviconUrl(),
                'hero_image' => $siteSettings->heroImageUrl(),
                'hero_image_srcset' => $siteSettings->heroImageSrcset(),
            ],
            'featuredProducts' => Product::query()
                ->where('featured', true)
                ->where('status', 'published')
                ->with([
                    'category:id,name,slug',
                    'images' => fn (HasMany $query) => $query
                        ->select(['id', 'product_id', 'sort_order'])
                        ->limit(1)
                        ->with('media'),
                ])
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(3)
                ->get([
                    'id',
                    'category_id',
                    'name',
                    'slug',
                    'short_description',
                    'price',
                    'currency',
                ])
                ->map(function (Product $product) use ($galleryImagePresenter): array {
                    $media = $product->images->first()?->getFirstMedia('images');
                    $image = $media !== null ? $galleryImagePresenter->present($media) : null;

                    return [
                        'id' => $product->id,
                        'name' => $product->name,
                        'slug' => $product->slug,
                        'short_description' => $product->short_description,
                        'price' => $product->price,
                        'currency' => $product->currency,
                        'category' => $product->category?->name,
                        'image' => $image['image_url'] ?? null,
                        'image_srcset' => $image['srcset'] ?? null,
                    ];
                })
                ->all(),
            'featuredLivestock' => Livestock::query()
                ->where('featured', true)
                ->where('status', 'published')
                ->with([
                    'category:id,name,slug',
                    'images' => fn (HasMany $query) => $query
                        ->select(['id', 'livestock_id', 'sort_order'])
                        ->limit(1)
                        ->with('media'),
                ])
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(3)
                ->get([
                    'id',
                    'livestock_category_id',
                    'name',
                    'slug',
                    'breed',
                    'gender',
                    'age',
                    'health_status',
                ])
                ->map(function (Livestock $animal) use ($galleryImagePresenter): array {
                    $media = $animal->images->first()?->getFirstMedia('images');
                    $image = $media !== null ? $galleryImagePresenter->present($media) : null;

                    return [
                        'id' => $animal->id,
                        'name' => $animal->name,
                        'slug' => $animal->slug,
                        'breed' => $animal->breed,
                        'gender' => $animal->gender,
                        'age' => $animal->age,
                        'health_status' => $animal->health_status,
                        'category' => $animal->category?->name,
                        'image' => $image['image_url'] ?? null,
                        'image_srcset' => $image['srcset'] ?? null,
                    ];
                })
                ->all(),
            'testimonials' => Testimonial::query()
                ->where('is_active', true)
                ->with('media')
                ->orderBy('display_order')
                ->orderBy('id')
                ->limit(3)
                ->get([
                    'id',
                    'customer_name',
                    'location',
                    'rating',
                    'review',
                ])
                ->map(fn (Testimonial $testimonial): array => [
                    'id' => $testimonial->id,
                    'customer_name' => $testimonial->customer_name,
                    'location' => $testimonial->location,
                    'rating' => $testimonial->rating,
                    'review' => $testimonial->review,
                    'photo_url' => $testimonial->photoUrl(),
                ])
                ->all(),
            'latestNews' => BlogPost::query()
                ->published()
                ->with(['media' => fn (MorphMany $query) => $query->where('collection_name', 'featured_image')])
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->limit(3)
                ->get(['id', 'title', 'slug', 'excerpt', 'published_at', 'is_pinned'])
                ->map(fn (BlogPost $post): array => [
                    'id' => $post->id,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'excerpt' => $post->excerpt,
                    'published_at' => $post->published_at?->toIso8601String(),
                    'is_pinned' => $post->is_pinned,
                    'featured_image_url' => $post->featuredImageUrl('small'),
                    'featured_image_srcset' => $post->featuredImageSrcset(),
                ])
                ->all(),
            'galleryPreview' => GalleryItem::query()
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
                ->limit(6)
                ->get([
                    'id',
                    'title',
                    'description',
                    'category',
                    'source_type',
                    'source_id',
                    'source_media_id',
                    'is_pinned',
                    'pin_order',
                    'display_order',
                ])
                ->map(fn (GalleryItem $item): array => $galleryImagePresenter->presentItem($item))
                ->all(),
            'faqs' => Faq::query()
                ->where('is_active', true)
                ->orderBy('display_order')
                ->orderBy('id')
                ->limit(3)
                ->get(['id', 'question', 'answer']),
        ]);
    }

    public function about(): Response
    {
        $siteSettings = SiteSetting::query()->first() ?? new SiteSetting;

        return Inertia::render('public/About', [
            'hero_image' => $siteSettings->heroImageUrl(),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('public/Contact');
    }

    public function faq(): Response
    {
        return Inertia::render('public/Faq', [
            'faqs' => Faq::query()
                ->where('is_active', true)
                ->orderBy('display_order')
                ->orderBy('id')
                ->get(['id', 'question', 'answer']),
        ]);
    }
}
