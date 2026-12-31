<?php

namespace App\Http\Controllers;

use App\Models\Livestock;
use App\Models\LivestockCategory;
use App\Models\LivestockImage;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class PublicLivestockController extends Controller
{
    public function index(): Response
    {
        $search = request()->string('search')->trim()->toString();
        $categorySlug = request()->string('category')->toString();

        $livestock = Livestock::query()
            ->where('status', 'published')
            ->with(['category:id,name,slug', 'images.media'])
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
            ->withQueryString()
            ->through(fn (Livestock $animal): array => [
                'id' => $animal->id,
                'name' => $animal->name,
                'slug' => $animal->slug,
                'breed' => $animal->breed,
                'gender' => $animal->gender,
                'age' => $animal->age,
                'health_status' => $animal->health_status,
                'category' => $animal->category?->name,
                'image' => $this->imageUrl($animal->images->first()),
            ]);

        return Inertia::render('public/livestock/Index', [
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

    public function show(Livestock $livestock): Response
    {
        abort_unless($livestock->status === 'published', 404);

        $livestock->load(['category:id,name,slug', 'images.media']);

        $recommendations = Livestock::query()
            ->where('status', 'published')
            ->whereKeyNot($livestock->id)
            ->where(function ($query) use ($livestock): void {
                $query->where('featured', true);

                if ($livestock->livestock_category_id !== null) {
                    $query->orWhere('livestock_category_id', $livestock->livestock_category_id);
                }
            })
            ->with(['category:id,name,slug', 'images.media'])
            ->orderByDesc('featured')
            ->orderByDesc('published_at')
            ->limit(4)
            ->get()
            ->map(fn (Livestock $animal): array => [
                'id' => $animal->id,
                'name' => $animal->name,
                'slug' => $animal->slug,
                'breed' => $animal->breed,
                'gender' => $animal->gender,
                'age' => $animal->age,
                'health_status' => $animal->health_status,
                'category' => $animal->category?->name,
                'image' => $this->imageUrl($animal->images->first()),
            ]);

        return Inertia::render('public/livestock/Show', [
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
                ]),
                'inquiry_url' => route('livestock.inquiries.store', [
                    'livestock' => $livestock->slug,
                ]),
                'category' => $livestock->category?->only(['name', 'slug']),
                'images' => $livestock->images->map(fn (LivestockImage $image): array => [
                    'id' => $image->id,
                    'src' => $this->imageUrl($image),
                    'thumbnail' => $this->imageUrl($image, 'thumbnail'),
                    'alt_text' => $image->alt_text,
                ])->all(),
            ],
            'recommendations' => $recommendations,
        ]);
    }

    private function imageUrl(?LivestockImage $image, string $conversion = ''): ?string
    {
        if ($image === null) {
            return null;
        }

        /** @var Media|null $media */
        $media = $image->getFirstMedia('images');

        return $media?->getUrl($conversion);
    }
}
