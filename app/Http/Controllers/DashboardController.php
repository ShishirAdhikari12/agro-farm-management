<?php

namespace App\Http\Controllers;

use App\Models\Communication;
use App\Models\VisitBooking;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $today = now()->startOfDay();
        $tomorrow = $today->addDay();

        $summary = Communication::query()
            ->selectRaw('COUNT(*) as total_messages')
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as new_messages',
                [Communication::STATUS_NEW],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN created_at >= ? AND created_at < ? THEN 1 ELSE 0 END), 0) as today_messages',
                [$today, $tomorrow],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as contacted_messages',
                [Communication::STATUS_CONTACTED],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as closed_messages',
                [Communication::STATUS_CLOSED],
            )
            ->first();

        $latestMessages = Communication::query()
            ->with('source')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get()
            ->map(fn (Communication $communication): array => [
                'id' => $communication->id,
                'name' => $communication->name,
                'source_type' => $communication->source_type,
                'source_label' => $communication->sourceLabel(),
                'subject' => $communication->subject,
                'status' => $communication->status,
                'received_at' => $communication->created_at?->toIso8601String(),
                'url' => route('admin.inbox.show', $communication),
            ])
            ->all();

        return Inertia::render('admin/dashboard', [
            'summary' => [
                'new_messages' => (int) ($summary?->new_messages ?? 0),
                'today_messages' => (int) ($summary?->today_messages ?? 0),
                'contacted_messages' => (int) ($summary?->contacted_messages ?? 0),
                'closed_messages' => (int) ($summary?->closed_messages ?? 0),
                'total_messages' => (int) ($summary?->total_messages ?? 0),
                'pending_visit_bookings' => VisitBooking::query()
                    ->where('status', VisitBooking::STATUS_PENDING)
                    ->count(),
            ],
            'latestMessages' => $latestMessages,
        ]);
    }
}
