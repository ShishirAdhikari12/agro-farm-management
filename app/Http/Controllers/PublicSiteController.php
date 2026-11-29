<?php

namespace App\Http\Controllers;

use App\Models\Livestock;
use App\Models\Product;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class PublicSiteController extends Controller
{
    public function home(): Response
    {
        $siteSettings = SiteSetting::query()->first()
            ?? new SiteSetting(['farm_name' => 'Sirjanshil']);

        return Inertia::render('public/Home', [
            'siteSettings' => [
                ...$siteSettings->toArray(),

                'logo' => $siteSettings->logoUrl(),
                'favicon' => $siteSettings->faviconUrl(),
                'hero_image' => $siteSettings->heroImageUrl(),
            ],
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
        $siteSettings = SiteSetting::query()->first() ?? new SiteSetting;

        return Inertia::render('public/About', [
            'hero_image' => $siteSettings->heroImageUrl(),
        ]);
    }

    public function contact(): Response
    {
        $siteSettings = SiteSetting::query()->first()
            ?? new SiteSetting(['farm_name' => 'Sirjanshil']);

        return Inertia::render('public/Contact', [
            'siteSettings' => [
                'farm_name' => $siteSettings->farm_name ?? 'Sirjanshil',
                'phone' => $siteSettings->phone,
                'email' => $siteSettings->email,
                'website' => $siteSettings->website,
                'address' => $siteSettings->address,
            ],
        ]);
    }
}
