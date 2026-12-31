<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreVisitBookingRequest;
use App\Models\VisitBooking;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PublicVisitBookingController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('public/VisitBooking', [
            'purposes' => VisitBooking::PURPOSES,
        ]);
    }

    public function store(StoreVisitBookingRequest $request): RedirectResponse
    {
        VisitBooking::query()->create([
            ...$request->validated(),
            'status' => VisitBooking::STATUS_PENDING,
            'communication_method' => VisitBooking::COMMUNICATION_NONE,
            'communication_status' => VisitBooking::COMMUNICATION_NONE,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your farm visit request has been submitted. We will be in touch soon.',
        ]);

        return back();
    }
}
