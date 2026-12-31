<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterVisitBookingsRequest;
use App\Http\Requests\RecordVisitBookingCommunicationRequest;
use App\Http\Requests\UpdateVisitBookingNotesRequest;
use App\Http\Requests\UpdateVisitBookingStatusRequest;
use App\Models\VisitBooking;
use App\Services\RecordVisitBookingCommunication as RecordVisitBookingCommunicationService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class VisitBookingController extends Controller
{
    public function index(FilterVisitBookingsRequest $request): Response
    {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');

        $bookings = VisitBooking::query()
            ->when($search !== '', function (Builder $query) use ($search): void {
                $like = "%{$search}%";
                $query->where(function (Builder $query) use ($like): void {
                    $query->where('name', 'like', $like)
                        ->orWhere('phone', 'like', $like)
                        ->orWhere('email', 'like', $like);
                });
            })
            ->when(
                isset($filters['status']),
                fn (Builder $query) => $query->where('status', $filters['status']),
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (VisitBooking $booking): array => [
                'id' => $booking->id,
                'name' => $booking->name,
                'email' => $booking->email,
                'phone' => $booking->phone,
                'preferred_date' => $booking->preferred_date->toDateString(),
                'preferred_time' => $booking->preferredTimeLabel(),
                'visitor_count' => $booking->visitor_count,
                'purpose_label' => $booking->purposeLabel(),
                'status' => $booking->status,
                'created_at' => $booking->created_at?->toIso8601String(),
            ]);

        return Inertia::render('admin/visit-bookings/Index', [
            'bookings' => $bookings,
            'filters' => [
                'search' => $search,
                'status' => $filters['status'] ?? '',
            ],
            'statuses' => VisitBooking::STATUSES,
        ]);
    }

    public function show(VisitBooking $visitBooking): Response
    {
        return Inertia::render('admin/visit-bookings/Show', [
            'booking' => [
                ...$visitBooking->only([
                    'id',
                    'name',
                    'email',
                    'phone',
                    'preferred_time',
                    'visitor_count',
                    'purpose',
                    'message',
                    'status',
                    'admin_notes',
                    'last_message',
                    'last_email',
                    'last_email_subject',
                    'communication_method',
                    'communication_status',
                ]),
                'preferred_date' => $visitBooking->preferred_date->toDateString(),
                'preferred_time' => $visitBooking->preferredTimeLabel(),
                'purpose_label' => $visitBooking->purposeLabel(),
                'sent_at' => $visitBooking->sent_at?->toIso8601String(),
                'created_at' => $visitBooking->created_at?->toIso8601String(),
            ],
            'statuses' => VisitBooking::STATUSES,
        ]);
    }

    public function updateStatus(
        UpdateVisitBookingStatusRequest $request,
        VisitBooking $visitBooking,
    ): RedirectResponse {
        $visitBooking->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Visit booking status updated.',
        ]);

        return back();
    }

    public function updateNotes(
        UpdateVisitBookingNotesRequest $request,
        VisitBooking $visitBooking,
    ): RedirectResponse {
        $visitBooking->update($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Visit booking notes saved.',
        ]);

        return back();
    }

    public function recordCommunication(
        RecordVisitBookingCommunicationRequest $request,
        VisitBooking $visitBooking,
        RecordVisitBookingCommunicationService $recordCommunication,
    ): RedirectResponse {
        $recordCommunication->record($visitBooking, $request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Communication marked as initiated.',
        ]);

        return back();
    }

    public function destroy(VisitBooking $visitBooking): RedirectResponse
    {
        $visitBooking->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Visit booking deleted.',
        ]);

        return to_route('admin.visit-bookings.index');
    }
}
