<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreContactMessageRequest;
use App\Services\StoreCommunication;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class PublicContactController extends Controller
{
    public function __construct(private StoreCommunication $storeCommunication) {}

    public function store(StoreContactMessageRequest $request): RedirectResponse
    {
        $this->storeCommunication->store($request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Thank you for your message. We will be in touch soon.',
        ]);

        return back();
    }
}
