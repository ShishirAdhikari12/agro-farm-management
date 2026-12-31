<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FilterTestimonialsRequest;
use App\Http\Requests\SaveTestimonialRequest;
use App\Models\Testimonial;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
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

    public function store(SaveTestimonialRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $photo = $data['photo'] ?? null;
        unset($data['photo'], $data['remove_photo']);

        $testimonial = Testimonial::create($data);

        if ($photo instanceof UploadedFile) {
            $testimonial->addMedia($photo)->toMediaCollection('customer_photo');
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

    public function update(SaveTestimonialRequest $request, Testimonial $testimonial): RedirectResponse
    {
        $data = $request->validated();
        $photo = $data['photo'] ?? null;
        $removePhoto = $request->boolean('remove_photo');
        unset($data['photo'], $data['remove_photo']);

        $testimonial->update($data);

        if ($photo instanceof UploadedFile) {
            $testimonial->addMedia($photo)->toMediaCollection('customer_photo');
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
