<?php

use App\Models\BlogPost;
use App\Models\Communication;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\User;
use App\Models\VisitBooking;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('admin.dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    Communication::factory()->create([
        'name' => 'Recent visitor',
        'status' => Communication::STATUS_NEW,
        'created_at' => now(),
    ]);
    VisitBooking::factory()->create([
        'status' => VisitBooking::STATUS_PENDING,
    ]);

    $this->actingAs($user);

    $this->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('summary.new_messages', 1)
            ->where('summary.today_messages', 1)
            ->where('summary.total_messages', 1)
            ->where('summary.pending_visit_bookings', 1)
            ->has('latestMessages', 1)
            ->where('latestMessages.0.name', 'Recent visitor'),
        );
});

test('dashboard aggregates content totals and combines recent activity', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create(['status' => 'published']);
    Product::factory()->draft()->create();
    $livestock = Livestock::factory()->create(['status' => 'published']);
    Livestock::factory()->draft()->create();
    BlogPost::factory()->published()->create(['title' => 'Published farm news']);
    BlogPost::factory()->create(['title' => 'Draft farm news']);
    GalleryItem::factory()->create([
        'title' => 'Farm landscape',
        'source_type' => 'upload',
        'category' => 'Farm landscape',
    ]);

    Communication::factory()->create([
        'name' => 'Recent contact',
        'source_type' => Communication::SOURCE_CONTACT,
        'source_id' => null,
        'status' => Communication::STATUS_NEW,
        'created_at' => now()->addMinute(),
    ]);
    Communication::factory()->create([
        'name' => 'Recent product inquiry',
        'source_type' => Communication::SOURCE_PRODUCT,
        'source_id' => $product->id,
        'status' => Communication::STATUS_CONTACTED,
        'created_at' => now()->addSeconds(30),
    ]);
    Communication::factory()->create([
        'name' => 'Recent livestock inquiry',
        'source_type' => Communication::SOURCE_LIVESTOCK,
        'source_id' => $livestock->id,
        'status' => Communication::STATUS_CLOSED,
        'created_at' => now(),
    ]);
    VisitBooking::factory()->create(['status' => VisitBooking::STATUS_PENDING]);
    VisitBooking::factory()->create(['status' => VisitBooking::STATUS_CONFIRMED]);

    $this->actingAs($user)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('summary.products', 2)
            ->where('summary.livestock', 2)
            ->where('summary.blog_posts', 2)
            ->where('summary.gallery_images', 1)
            ->where('summary.contact_messages', 1)
            ->where('summary.product_inquiries', 1)
            ->where('summary.livestock_inquiries', 1)
            ->where('summary.visit_requests', 2)
            ->where('summary.pending_visit_bookings', 1)
            ->where('systemSummary.active_products', 1)
            ->where('systemSummary.active_livestock', 1)
            ->where('systemSummary.published_posts', 1)
            ->where('systemSummary.gallery_images', 1)
            ->has('recentActivity', 6)
            ->where('recentActivity.0.title', 'Recent contact')
            ->where('recentActivity.0.type', 'message')
            ->where('recentActivity.1.title', 'Recent product inquiry')
            ->where('recentActivity.1.type', 'inquiry')
            ->where('recentActivity.5.type', 'gallery_upload'),
        );
});
