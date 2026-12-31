<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterFaqsRequest;
use App\Http\Requests\SaveFaqRequest;
use App\Models\Faq;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class FaqController extends Controller
{
    public function index(FilterFaqsRequest $request): Response
    {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');
        $status = $filters['status'] ?? '';

        $faqs = Faq::query()
            ->when(
                $search !== '',
                fn ($query) => $query->where('question', 'like', "%{$search}%"),
            )
            ->when(
                $status === 'active',
                fn ($query) => $query->where('is_active', true),
            )
            ->when(
                $status === 'inactive',
                fn ($query) => $query->where('is_active', false),
            )
            ->orderBy('display_order')
            ->orderBy('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Faq $faq): array => [
                'id' => $faq->id,
                'question' => $faq->question,
                'display_order' => $faq->display_order,
                'is_active' => $faq->is_active,
                'updated_at' => $faq->updated_at?->toDateString(),
            ]);

        return Inertia::render('admin/faqs/Index', [
            'faqs' => $faqs,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/faqs/Form', [
            'faq' => null,
        ]);
    }

    public function store(SaveFaqRequest $request): RedirectResponse
    {
        Faq::create($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'FAQ created.',
        ]);

        return to_route('admin.faqs.index');
    }

    public function edit(Faq $faq): Response
    {
        return Inertia::render('admin/faqs/Form', [
            'faq' => $faq->only([
                'id',
                'question',
                'answer',
                'display_order',
                'is_active',
            ]),
        ]);
    }

    public function update(SaveFaqRequest $request, Faq $faq): RedirectResponse
    {
        $faq->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'FAQ updated.',
        ]);

        return to_route('admin.faqs.index');
    }

    public function destroy(Faq $faq): RedirectResponse
    {
        $faq->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'FAQ deleted.',
        ]);

        return to_route('admin.faqs.index');
    }
}
