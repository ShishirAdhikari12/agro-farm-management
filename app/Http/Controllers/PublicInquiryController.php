<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInquiryRequest;
use App\Models\Livestock;
use App\Models\Product;
use App\Services\StoreCommunication;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class PublicInquiryController extends Controller
{
    public function __construct(private StoreCommunication $storeCommunication) {}

    public function storeProduct(StoreInquiryRequest $request, Product $product): RedirectResponse
    {
        abort_unless($product->status === 'published', 404);

        $this->storeCommunication->store($request->validated(), $product);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your product inquiry was sent.',
        ]);

        return back();
    }

    public function storeLivestock(StoreInquiryRequest $request, Livestock $livestock): RedirectResponse
    {
        abort_unless($livestock->status === 'published', 404);

        $this->storeCommunication->store($request->validated(), $livestock);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your livestock inquiry was sent.',
        ]);

        return back();
    }
}
