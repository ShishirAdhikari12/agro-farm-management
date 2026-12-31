<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchRequest;
use App\Services\SearchService;
use App\Services\SeoMetadata;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function __invoke(
        SearchRequest $request,
        SearchService $searchService,
        SeoMetadata $seoMetadata,
    ): Response {
        $query = $request->validated('q') ?? '';

        return Inertia::render('public/Search', [
            'q' => $query,
            'seo' => $seoMetadata->build(
                title: $query !== '' ? "Search: {$query}" : 'Search',
                descriptionSources: [
                    $query !== ''
                        ? "Search farm products, livestock, news, and gallery items for {$query}."
                        : 'Search farm products, livestock, news, and gallery items.',
                ],
                canonicalUrl: route('search.index'),
            ),
            ...$searchService->search($query),
        ]);
    }
}
