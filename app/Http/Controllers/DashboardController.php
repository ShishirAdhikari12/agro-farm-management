<?php

namespace App\Http\Controllers;

use App\Models\BlogPost;
use App\Models\Communication;
use App\Models\GalleryItem;
use App\Models\Livestock;
use App\Models\Product;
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
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN source_type = ? THEN 1 ELSE 0 END), 0) as contact_messages',
                [Communication::SOURCE_CONTACT],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN source_type = ? THEN 1 ELSE 0 END), 0) as product_inquiries',
                [Communication::SOURCE_PRODUCT],
            )
            ->selectRaw(
                'COALESCE(SUM(CASE WHEN source_type = ? THEN 1 ELSE 0 END), 0) as livestock_inquiries',
                [Communication::SOURCE_LIVESTOCK],
            )
            ->first();

        $communications = Communication::query()
            ->with('source')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(5)
            ->get(['id', 'name', 'source_type', 'source_id', 'subject', 'status', 'created_at']);

        $latestMessages = $communications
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

        $productCounts = Product::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as active', ['published'])
            ->first();
        $livestockCounts = Livestock::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as active', ['published'])
            ->first();
        $blogPostCounts = BlogPost::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as published', [BlogPost::STATUS_PUBLISHED])
            ->first();
        $visitBookingCounts = VisitBooking::query()
            ->selectRaw('COUNT(*) as total')
            ->selectRaw('COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) as pending', [VisitBooking::STATUS_PENDING])
            ->first();

        $recentBlogPosts = BlogPost::query()
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'title', 'slug', 'status', 'updated_at'])
            ->map(fn (BlogPost $post): array => [
                'type' => 'blog_post',
                'label' => $post->status === BlogPost::STATUS_PUBLISHED ? 'Published news' : 'Draft news',
                'title' => $post->title,
                'description' => $post->status,
                'occurred_at' => $post->updated_at?->toIso8601String(),
                'sort_timestamp' => $post->updated_at?->getTimestamp() ?? 0,
                'url' => route('admin.news.edit', $post),
            ]);

        $recentGalleryUploads = GalleryItem::query()
            ->where('source_type', 'upload')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->limit(3)
            ->get(['id', 'title', 'category', 'created_at'])
            ->map(fn (GalleryItem $item): array => [
                'type' => 'gallery_upload',
                'label' => 'Gallery upload',
                'title' => $item->title,
                'description' => $item->category,
                'occurred_at' => $item->created_at?->toIso8601String(),
                'sort_timestamp' => $item->created_at?->getTimestamp() ?? 0,
                'url' => route('admin.gallery.edit', $item),
            ]);

        $recentActivity = collect($communications)
            ->map(fn (Communication $communication): array => [
                'type' => $communication->source_type === Communication::SOURCE_CONTACT ? 'message' : 'inquiry',
                'label' => match ($communication->source_type) {
                    Communication::SOURCE_CONTACT => 'Contact message',
                    Communication::SOURCE_PRODUCT => 'Product inquiry',
                    Communication::SOURCE_LIVESTOCK => 'Livestock inquiry',
                    default => 'Visitor message',
                },
                'title' => $communication->name,
                'description' => $communication->subject ?: $communication->sourceLabel(),
                'occurred_at' => $communication->created_at?->toIso8601String(),
                'sort_timestamp' => $communication->created_at?->getTimestamp() ?? 0,
                'url' => route('admin.inbox.show', $communication),
            ])
            ->concat($recentBlogPosts)
            ->concat($recentGalleryUploads)
            ->sortByDesc('sort_timestamp')
            ->take(8)
            ->map(fn (array $activity): array => [
                'type' => $activity['type'],
                'label' => $activity['label'],
                'title' => $activity['title'],
                'description' => $activity['description'],
                'occurred_at' => $activity['occurred_at'],
                'url' => $activity['url'],
            ])
            ->values()
            ->all();

        $galleryTotal = GalleryItem::query()->count();

        return Inertia::render('admin/dashboard', [
            'summary' => [
                'new_messages' => (int) ($summary?->new_messages ?? 0),
                'today_messages' => (int) ($summary?->today_messages ?? 0),
                'contacted_messages' => (int) ($summary?->contacted_messages ?? 0),
                'closed_messages' => (int) ($summary?->closed_messages ?? 0),
                'total_messages' => (int) ($summary?->total_messages ?? 0),
                'contact_messages' => (int) ($summary?->contact_messages ?? 0),
                'product_inquiries' => (int) ($summary?->product_inquiries ?? 0),
                'livestock_inquiries' => (int) ($summary?->livestock_inquiries ?? 0),
                'pending_visit_bookings' => (int) ($visitBookingCounts?->pending ?? 0),
                'visit_requests' => (int) ($visitBookingCounts?->total ?? 0),
                'products' => (int) ($productCounts?->total ?? 0),
                'livestock' => (int) ($livestockCounts?->total ?? 0),
                'blog_posts' => (int) ($blogPostCounts?->total ?? 0),
                'gallery_images' => $galleryTotal,
            ],
            'systemSummary' => [
                'active_products' => (int) ($productCounts?->active ?? 0),
                'active_livestock' => (int) ($livestockCounts?->active ?? 0),
                'published_posts' => (int) ($blogPostCounts?->published ?? 0),
                'gallery_images' => $galleryTotal,
            ],
            'latestMessages' => $latestMessages,
            'recentActivity' => $recentActivity,
        ]);
    }
}
