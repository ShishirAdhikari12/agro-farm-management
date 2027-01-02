<?php

use App\Models\Testimonial;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can create update and remove a testimonial photo', function () {
    Storage::fake('local');
    Storage::fake('s3');
    $admin = User::factory()->create();
    $this->actingAs($admin);
    $photoUploadId = stageImageForTest(
        $this,
        UploadedFile::fake()->image('customer.png', 800, 800),
        'testimonial',
    );

    $this->post(route('admin.testimonials.store'), [
        'customer_name' => 'Avery Visitor',
        'location' => 'Bharatpur',
        'rating' => 5,
        'review' => 'Fresh produce and kind service.',
        'display_order' => 3,
        'is_active' => true,
        'photo_upload_id' => $photoUploadId,
    ])
        ->assertRedirect(route('admin.testimonials.index'));

    $testimonial = Testimonial::query()->firstOrFail();
    $customerPhoto = $testimonial->getFirstMedia('customer_photo');
    expect($customerPhoto)->not->toBeNull();
    $this->assertDatabaseHas('testimonials', [
        'id' => $testimonial->id,
        'customer_name' => 'Avery Visitor',
        'rating' => 5,
        'is_active' => true,
    ]);

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('testimonials.0.photo_url', $customerPhoto->getAvailableUrl(['thumbnail'])),
        );

    $this->actingAs($admin)
        ->put(route('admin.testimonials.update', $testimonial), [
            'customer_name' => 'Avery Customer',
            'location' => '',
            'rating' => 4,
            'review' => 'Updated review.',
            'display_order' => 1,
            'is_active' => false,
            'remove_photo' => true,
        ])
        ->assertRedirect(route('admin.testimonials.index'));

    $testimonial->refresh();
    expect($testimonial->getFirstMedia('customer_photo'))->toBeNull();
    $this->assertDatabaseHas('testimonials', [
        'id' => $testimonial->id,
        'customer_name' => 'Avery Customer',
        'location' => null,
        'rating' => 4,
        'is_active' => false,
        'display_order' => 1,
    ]);
});

test('testimonial rating validation only accepts values from one to five', function () {
    $this->actingAs(User::factory()->create())
        ->from(route('admin.testimonials.create'))
        ->post(route('admin.testimonials.store'), [
            'customer_name' => 'Avery Visitor',
            'rating' => 6,
            'review' => 'A review.',
            'display_order' => 0,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.testimonials.create'))
        ->assertSessionHasErrors(['rating']);

    $this->assertDatabaseCount('testimonials', 0);
});

test('admin can search and filter testimonials and results are paginated', function () {
    $admin = User::factory()->create();
    $active = Testimonial::factory()->create([
        'customer_name' => 'Avery Customer',
        'is_active' => true,
        'display_order' => 2,
    ]);
    Testimonial::factory()->create([
        'customer_name' => 'Avery Inactive',
        'is_active' => false,
    ]);
    Testimonial::factory()->create([
        'customer_name' => 'Morgan Customer',
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.testimonials.index', [
            'search' => 'Avery',
            'status' => 'active',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/testimonials/Index')
            ->has('testimonials.data', 1)
            ->where('testimonials.data.0.id', $active->id)
            ->where('filters.search', 'Avery')
            ->where('filters.status', 'active'),
        );

    Testimonial::factory()->count(21)->create();

    $this->actingAs($admin)
        ->get(route('admin.testimonials.index', ['page' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('testimonials.per_page', 20)
            ->where('testimonials.total', 24)
            ->has('testimonials.data', 4),
        );
});

test('homepage shows active testimonials in display order with ratings', function () {
    $laterTestimonial = Testimonial::factory()->create([
        'customer_name' => 'Later Review',
        'display_order' => 20,
        'rating' => 3,
    ]);
    $firstTestimonial = Testimonial::factory()->create([
        'customer_name' => 'First Review',
        'display_order' => 1,
        'rating' => 5,
    ]);
    Testimonial::factory()->inactive()->create();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Home')
            ->has('testimonials', 2)
            ->where('testimonials.0.id', $firstTestimonial->id)
            ->where('testimonials.0.rating', 5)
            ->where('testimonials.1.id', $laterTestimonial->id),
        );
});

test('guests cannot access testimonial management', function () {
    $this->get(route('admin.testimonials.index'))
        ->assertRedirect(route('login'));
});
