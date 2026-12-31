<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\Product;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;

class SeoController extends Controller
{
    public function sitemap(): Response
    {
        $staticPages = [
            'home',
            'about',
            'contact',
            'faq',
            'gallery.index',
            'news.index',
            'products.index',
            'livestock.index',
            'visit-bookings.create',
        ];

        $urls = collect($staticPages)
            ->map(fn (string $routeName): array => [
                'loc' => route($routeName),
                'lastmod' => null,
            ])
            ->concat($this->contentUrls(
                Product::query()->where('status', 'published')->get(['slug', 'updated_at']),
                'products.show',
                'product',
            ))
            ->concat($this->contentUrls(
                Livestock::query()->where('status', 'published')->get(['slug', 'updated_at']),
                'livestock.show',
                'livestock',
            ))
            ->concat($this->contentUrls(
                BlogPost::query()->published()->get(['slug', 'updated_at']),
                'news.show',
                'blogPost',
            ))
            ->values();

        return response()
            ->view('seo.sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }

    public function robots(): Response
    {
        return response(
            "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ".route('seo.sitemap')."\n",
            200,
            ['Content-Type' => 'text/plain; charset=UTF-8'],
        );
    }

    /**
     * @param  Collection<int, Product|Livestock|BlogPost>  $records
     * @return Collection<int, array{loc: string, lastmod: ?string}>
     */
    private function contentUrls(Collection $records, string $routeName, string $parameterName): Collection
    {
        return $records->map(fn (Product|Livestock|BlogPost $record): array => [
            'loc' => route($routeName, [$parameterName => $record->slug]),
            'lastmod' => $record->updated_at?->toAtomString(),
        ]);
    }
}
