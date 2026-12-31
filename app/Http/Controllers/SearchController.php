<?php

namespace App\Http\Controllers;

use App\Http\Requests\SearchRequest;
use App\Services\SearchService;
use Inertia\Inertia;
use Inertia\Response;

class SearchController extends Controller
{
    public function __invoke(SearchRequest $request, SearchService $searchService): Response
    {
        $query = $request->validated('q') ?? '';

        return Inertia::render('public/Search', [
            'q' => $query,
            ...$searchService->search($query),
        ]);
    }
}
