<?php

namespace App\Http\Controllers;

use App\Models\Livestock;
use App\Models\LivestockCategory;
use App\Models\LivestockImage;
use App\Services\GalleryImagePresenter;
use App\Services\SeoMetadata;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Inertia\Inertia;
use Inertia\Response;

class PublicLivestockController extends Controller
{
    public function index(
        GalleryImagePresenter $imagePresenter,
        SeoMetadata $seoMetadata,
    ): Response {
        $search = request()->string('search')->trim()->toString();
        $categorySlug = request()->string('category')->toString();

        $livestockPage = Livestock::query()
            ->select([
                'id',
                'livestock_category_id',
                'name',
                'slug',
                'breed',
                'gender',
                'age',
                'health_status',
            ])
            ->where('status', 'published')
            ->with([
                'category:id,name,slug',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'livestock_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('breed', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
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

        foreach ($livestockPage->getCollection() as $animal) {
            $media = $animal->images->first()?->getFirstMedia('images');

            if ($media !== null) {
                $seoImage = $media->getUrl('large');
                break;
            }
        }

        $livestock = $livestockPage->through(function (Livestock $animal) use ($imagePresenter): array {
            $media = $animal->images->first()?->getFirstMedia('images');
            $image = $media !== null ? $imagePresenter->present($media) : null;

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
        });

        return Inertia::render('public/livestock/Index', [
            'seo' => $seoMetadata->build(
                title: 'Livestock',
                descriptionSources: ['Explore livestock raised and cared for at our farm.'],
                imageUrl: $seoImage,
                canonicalUrl: route('livestock.index'),
            ),
            'livestock' => $livestock,
            'categories' => LivestockCategory::query()
                ->whereHas('livestock', fn ($query) => $query->where('status', 'published'))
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
        Livestock $livestock,
        GalleryImagePresenter $imagePresenter,
        SeoMetadata $seoMetadata,
    ): Response {
        abort_unless($livestock->status === 'published', 404);

        $livestock->load([
            'category:id,name,slug',
            'images' => fn (HasMany $query) => $query
                ->select(['id', 'livestock_id', 'sort_order', 'alt_text'])
                ->with('media'),
        ]);

        $recommendations = Livestock::query()
            ->select([
                'id',
                'livestock_category_id',
                'name',
                'slug',
                'breed',
                'gender',
                'age',
                'health_status',
            ])
            ->where('status', 'published')
            ->whereKeyNot($livestock->id)
            ->where(function ($query) use ($livestock): void {
                $query->where('featured', true);

                if ($livestock->livestock_category_id !== null) {
                    $query->orWhere('livestock_category_id', $livestock->livestock_category_id);
                }
            })
            ->with([
                'category:id,name,slug',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'livestock_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->orderByDesc('featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get()
            ->map(function (Livestock $animal) use ($imagePresenter): array {
                $media = $animal->images->first()?->getFirstMedia('images');
                $image = $media !== null ? $imagePresenter->present($media) : null;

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
            });

        $seo = $seoMetadata->build(
            title: $livestock->name,
            customTitle: $livestock->seo_title,
            customDescription: $livestock->seo_description,
            descriptionSources: [$livestock->description],
            keywords: $livestock->seo_keywords,
            imageUrl: $livestock->images
                ->first(fn (LivestockImage $image): bool => $image->getFirstMedia('images') !== null)
                ?->getFirstMedia('images')
                ?->getUrl('large'),
            canonicalUrl: route('livestock.show', ['livestock' => $livestock->slug]),
        );

        return Inertia::render('public/livestock/Show', [
            'seo' => $seo,
            'livestock' => [
                ...$livestock->only([
                    'id',
                    'name',
                    'slug',
                    'breed',
                    'gender',
                    'age',
                    'health_status',
                    'description',
                    'seo_title',
                    'seo_description',
                    'seo_keywords',
                ]),
                'inquiry_url' => route('livestock.inquiries.store', [
                    'livestock' => $livestock->slug,
                ]),
                'category' => $livestock->category?->only(['name', 'slug']),
                'images' => $livestock->images->map(function (LivestockImage $image) use ($imagePresenter): array {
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
