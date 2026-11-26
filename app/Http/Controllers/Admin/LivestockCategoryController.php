<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveLivestockCategoryRequest;
use App\Models\LivestockCategory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class LivestockCategoryController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $categories = LivestockCategory::query()
            ->with('parent:id,name')
            ->withCount('livestock')
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->orderBy('sort_order')
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (LivestockCategory $category): array => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'parent' => $category->parent?->name,
                'livestock_count' => $category->livestock_count,
                'updated_at' => $category->updated_at?->toDateString(),
            ]);

        return Inertia::render('admin/livestockCategories/Index', [
            'categories' => $categories,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/livestockCategories/Form', [
            'category' => null,
            'parents' => $this->parentOptions(),
        ]);
    }

    public function store(SaveLivestockCategoryRequest $request): RedirectResponse
    {
        LivestockCategory::create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livestock category created.']);

        return to_route('admin.livestock-categories.index');
    }

    public function edit(LivestockCategory $livestockCategory): Response
    {
        return Inertia::render('admin/livestockCategories/Form', [
            'category' => $livestockCategory->only(['id', 'name', 'slug', 'parent_id', 'description', 'sort_order']),
            'parents' => $this->parentOptions($livestockCategory),
        ]);
    }

    public function update(SaveLivestockCategoryRequest $request, LivestockCategory $livestockCategory): RedirectResponse
    {
        $livestockCategory->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livestock category updated.']);

        return to_route('admin.livestock-categories.index');
    }

    public function destroy(LivestockCategory $livestockCategory): RedirectResponse
    {
        DB::transaction(function () use ($livestockCategory): void {
            $livestockCategory->children()->update(['parent_id' => null]);
            $livestockCategory->livestock()->update(['livestock_category_id' => null]);
            $livestockCategory->delete();
        });

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livestock category deleted.']);

        return to_route('admin.livestock-categories.index');
    }

    /**
     * @return array<int, array{id: int, name: string}>
     */
    private function parentOptions(?LivestockCategory $category = null): array
    {
        return LivestockCategory::query()
            ->when($category, fn ($query) => $query->whereKeyNot($category->id))
            ->orderBy('name')
            ->get(['id', 'name'])
            ->toArray();
    }
}
