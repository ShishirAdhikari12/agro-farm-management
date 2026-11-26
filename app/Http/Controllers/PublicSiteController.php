<?php

namespace App\Http\Controllers;

use App\Models\Livestock;
use App\Models\Product;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    private function imageUrl(SiteSetting $settings, string $collection, string $conversion): ?string
    {
        return $settings->getFirstMedia($collection)?->getAvailableUrl([$conversion]);
    }

    public function home(): Response
    {
        $siteSettings = SiteSetting::first();

        return Inertia::render('public/Home', [
            'siteSettings' => $siteSettings ? [
                ...$siteSettings->toArray(),

                'logo' => $this->imageUrl($siteSettings, 'logo', 'logo'),
                'favicon' => $this->imageUrl($siteSettings, 'favicon', 'favicon'),
                'hero_image' => $this->imageUrl($siteSettings, 'hero', 'hero'),
            ] : null,
            'featuredProducts' => Product::query()
                ->where('featured', true)
                ->where('status', 'published')
                ->with(['category:id,name,slug', 'images.media'])
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->get()
                ->map(fn (Product $product): array => [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'short_description' => $product->short_description,
                    'price' => $product->price,
                    'currency' => $product->currency,
                    'category' => $product->category?->name,
                    'image' => $product->images->first()
                        ?->getFirstMedia('images')
                        ?->getUrl(),
                ])
                ->all(),
            'featuredLivestock' => Livestock::query()
                ->where('featured', true)
                ->where('status', 'published')
                ->with(['category:id,name,slug', 'images.media'])
                ->orderByDesc('published_at')
                ->orderByDesc('id')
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
                    'image' => $animal->images->first()
                        ?->getFirstMedia('images')
                        ?->getUrl(),
                ])
                ->all(),
        ]);
    }

    public function about(): Response
    {
        $siteSettings = SiteSetting::query()->first();

        return Inertia::render('public/About', [
            'hero_image' => $siteSettings
                ? $this->imageUrl($siteSettings, 'hero', 'hero')
                : null,
        ]);
    }
}
