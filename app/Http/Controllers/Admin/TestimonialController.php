<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterTestimonialsRequest;
use App\Http\Requests\SaveTestimonialRequest;
use App\Models\Testimonial;
use App\Models\User;
use App\Services\TemporaryImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TestimonialController extends Controller
{
    public function index(FilterTestimonialsRequest $request): Response
    {
        $filters = $request->validated();
        $search = trim($filters['search'] ?? '');
        $status = $filters['status'] ?? '';

        $testimonials = Testimonial::query()
            ->with('media')
            ->when(
                $search !== '',
                fn ($query) => $query->where('customer_name', 'like', "%{$search}%"),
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
            ->through(fn (Testimonial $testimonial): array => [
                'id' => $testimonial->id,
                'customer_name' => $testimonial->customer_name,
                'location' => $testimonial->location,
                'rating' => $testimonial->rating,
                'display_order' => $testimonial->display_order,
                'is_active' => $testimonial->is_active,
                'photo_url' => $testimonial->photoUrl(),
            ]);

        return Inertia::render('admin/testimonials/Index', [
            'testimonials' => $testimonials,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/testimonials/Form', [
            'testimonial' => null,
        ]);
    }

    public function store(
        SaveTestimonialRequest $request,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $data = $request->validated();
        $photoUploadId = $data['photo_upload_id'] ?? null;
        unset($data['photo_upload_id'], $data['remove_photo']);

        $user = $request->user();
        if ($photoUploadId !== null) {
            if (! is_string($photoUploadId) || ! $user instanceof User) {
                throw ValidationException::withMessages([
                    'photo_upload_id' => 'The customer photo upload is invalid.',
                ]);
            }

            $uploads->readyUploads([$photoUploadId], $user, 'testimonial');
        }

        $testimonial = Testimonial::create($data);
        if ($photoUploadId !== null) {
            $uploads->attach($photoUploadId, $user, 'testimonial', $testimonial, 'customer_photo');
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Testimonial created.',
        ]);

        return to_route('admin.testimonials.index');
    }

    public function edit(Testimonial $testimonial): Response
    {
        $testimonial->load('media');

        return Inertia::render('admin/testimonials/Form', [
            'testimonial' => [
                ...$testimonial->only([
                    'id',
                    'customer_name',
                    'location',
                    'rating',
                    'review',
                    'display_order',
                    'is_active',
                ]),
                'photo_url' => $testimonial->photoUrl(),
            ],
        ]);
    }

    public function update(
        SaveTestimonialRequest $request,
        Testimonial $testimonial,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $data = $request->validated();
        $photoUploadId = $data['photo_upload_id'] ?? null;
        $removePhoto = $request->boolean('remove_photo');
        unset($data['photo_upload_id'], $data['remove_photo']);

        $user = $request->user();
        if ($photoUploadId !== null) {
            if (! is_string($photoUploadId) || ! $user instanceof User) {
                throw ValidationException::withMessages([
                    'photo_upload_id' => 'The customer photo upload is invalid.',
                ]);
            }

            $uploads->readyUploads([$photoUploadId], $user, 'testimonial');
        }

        $testimonial->update($data);

        if ($photoUploadId !== null) {
            $uploads->attach($photoUploadId, $user, 'testimonial', $testimonial, 'customer_photo');
        } elseif ($removePhoto) {
            $testimonial->clearMediaCollection('customer_photo');
        }

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Testimonial updated.',
        ]);

        return to_route('admin.testimonials.index');
    }

    public function destroy(Testimonial $testimonial): RedirectResponse
    {
        $testimonial->clearMediaCollection('customer_photo');
        $testimonial->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Testimonial deleted.',
        ]);

        return to_route('admin.testimonials.index');
    }
}
