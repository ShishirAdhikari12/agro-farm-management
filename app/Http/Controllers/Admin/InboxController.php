<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterCommunicationsRequest;
use App\Http\Requests\MarkCommunicationContactedRequest;
use App\Http\Requests\UpdateCommunicationRequest;
use App\Models\Communication;
use App\Models\Livestock;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class InboxController extends Controller
{
    public function index(FilterCommunicationsRequest $request): Response
    {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');

        $messages = Communication::query()
            ->with('source')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $like = "%{$search}%";

                    $query->where('name', 'like', $like)
                        ->orWhere('phone', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('subject', 'like', $like)
                        ->orWhereHasMorph(
                            'source',
                            [Product::class, Livestock::class],
                            fn (Builder $sourceQuery) => $sourceQuery->where('name', 'like', $like),
                        );
                });
            })
            ->when(
                in_array($filters['status'] ?? null, [
                    Communication::STATUS_NEW,
                    Communication::STATUS_CONTACTED,
                    Communication::STATUS_CLOSED,
                ], true),
                fn (Builder $query) => $query->where('status', $filters['status']),
            )
            ->when(
                in_array($filters['source'] ?? null, [
                    Communication::SOURCE_CONTACT,
                    Communication::SOURCE_PRODUCT,
                    Communication::SOURCE_LIVESTOCK,
                ], true),
                fn (Builder $query) => $query->where('source_type', $filters['source']),
            )
            ->when(
                in_array($filters['replied_via'] ?? null, [
                    Communication::REPLIED_NONE,
                    Communication::REPLIED_PHONE,
                    Communication::REPLIED_WHATSAPP,
                    Communication::REPLIED_EMAIL,
                ], true),
                fn (Builder $query) => $query->where('replied_via', $filters['replied_via']),
            )
            ->when(
                isset($filters['from']),
                fn (Builder $query) => $query->where(
                    'created_at',
                    '>=',
                    CarbonImmutable::parse($filters['from'])->startOfDay(),
                ),
            )
            ->when(
                isset($filters['to']),
                fn (Builder $query) => $query->where(
                    'created_at',
                    '<',
                    CarbonImmutable::parse($filters['to'])->addDay()->startOfDay(),
                ),
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Communication $communication): array => [
                'id' => $communication->id,
                'name' => $communication->name,
                'phone' => $communication->phone,
                'email' => $communication->email,
                'source_type' => $communication->source_type,
                'source_label' => $communication->sourceLabel(),
                'source_url' => $communication->sourceAdminUrl(),
                'source_thumbnail' => $communication->sourceThumbnailUrl(),
                'subject' => $communication->subject,
                'status' => $communication->status,
                'replied_via' => $communication->replied_via,
                'received_at' => $communication->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/inbox/Index', [
            'messages' => $messages,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
                'source' => $filters['source'] ?? '',
                'replied_via' => $filters['replied_via'] ?? '',
                'from' => $filters['from'] ?? '',
                'to' => $filters['to'] ?? '',
            ],
        ]);
    }

    public function show(Communication $communication): Response
    {
        $communication->load('source');

        return Inertia::render('admin/inbox/Show', [
            'communication' => [
                ...$communication->only([
                    'id',
                    'name',
                    'phone',
                    'email',
                    'subject',
                    'message',
                    'source_type',
                    'status',
                    'internal_notes',
                    'replied_via',
                ]),
                'source_label' => $communication->sourceLabel(),
                'source_url' => $communication->sourceAdminUrl(),
                'source_public_url' => $communication->sourcePublicUrl(),
                'source_thumbnail' => $communication->sourceThumbnailUrl(),
                'replied_at' => $communication->replied_at?->toIso8601String(),
                'received_at' => $communication->created_at?->toIso8601String(),
            ],
        ]);
    }

    public function update(
        UpdateCommunicationRequest $request,
        Communication $communication,
    ): RedirectResponse {
        $communication->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Inbox message updated.',
        ]);

        return back();
    }

    public function destroy(Communication $communication): RedirectResponse
    {
        $communication->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Inbox message deleted.',
        ]);

        return to_route('admin.inbox.index');
    }

    public function markContacted(
        MarkCommunicationContactedRequest $request,
        Communication $communication,
    ): RedirectResponse {
        $communication->update([
            'status' => Communication::STATUS_CONTACTED,
            'replied_via' => $request->validated('replied_via'),
            'replied_at' => now(),
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Message marked as contacted.',
        ]);

        return back();
    }
}
