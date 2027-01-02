<?php

use App\Http\Controllers\Admin\BlogPostController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\GalleryController;
use App\Http\Controllers\Admin\InboxController;
use App\Http\Controllers\Admin\LivestockCategoryController;
use App\Http\Controllers\Admin\LivestockController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\TemporaryImageUploadController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\Admin\UserController as AdminUserController;
use App\Http\Controllers\Admin\VisitBookingController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicContactController;
use App\Http\Controllers\PublicGalleryController;
use App\Http\Controllers\PublicInquiryController;
use App\Http\Controllers\PublicLivestockController;
use App\Http\Controllers\PublicNewsController;
use App\Http\Controllers\PublicProductController;
use App\Http\Controllers\PublicSiteController;
use App\Http\Controllers\PublicVisitBookingController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\SeoController;
use App\Http\Controllers\SiteSettingController;
use Illuminate\Support\Facades\Route;

Route::get('/sitemap.xml', [SeoController::class, 'sitemap'])
    ->name('seo.sitemap');
Route::get('/robots.txt', [SeoController::class, 'robots'])
    ->name('seo.robots');

Route::get('/', [PublicSiteController::class, 'home'])
    ->name('home');
Route::get('/about', [PublicSiteController::class, 'about'])
    ->name('about');
Route::get('/contact', [PublicSiteController::class, 'contact'])
    ->name('contact');
Route::get('/search', SearchController::class)
    ->name('search.index');
Route::get('/book-a-visit', [PublicVisitBookingController::class, 'create'])
    ->name('visit-bookings.create');
Route::post('/book-a-visit', [PublicVisitBookingController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('visit-bookings.store');
Route::get('/faq', [PublicSiteController::class, 'faq'])
    ->name('faq');
Route::get('/gallery', [PublicGalleryController::class, 'index'])
    ->name('gallery.index');
Route::get('/news', [PublicNewsController::class, 'index'])
    ->name('news.index');
Route::get('/news/{blogPost:slug}', [PublicNewsController::class, 'show'])
    ->name('news.show');
Route::post('/contact', [PublicContactController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('contact.store');
Route::post('/products/{product:slug}/inquiries', [PublicInquiryController::class, 'storeProduct'])
    ->middleware('throttle:5,1')
    ->name('products.inquiries.store');
Route::get('/products', [PublicProductController::class, 'index'])
    ->name('products.index');
Route::get('/products/{product:slug}', [PublicProductController::class, 'show'])
    ->name('products.show');
Route::get('/livestock', [PublicLivestockController::class, 'index'])
    ->name('livestock.index');
Route::get('/livestock/{livestock:slug}', [PublicLivestockController::class, 'show'])
    ->name('livestock.show');
Route::post('/livestock/{livestock:slug}/inquiries', [PublicInquiryController::class, 'storeLivestock'])
    ->middleware('throttle:5,1')
    ->name('livestock.inquiries.store');

// Route::inertia('/', 'public/Home')->name('home');
// Route::inertia('/about', 'public/About')->name('about');

Route::prefix('admin')
    ->middleware(['auth', 'verified', 'role:admin,staff,editor,demo'])
    ->name('admin.')
    ->group(function () {
        Route::middleware('role:admin,staff,editor,demo')->group(function () {
            Route::post('image-uploads', [TemporaryImageUploadController::class, 'store'])
                ->name('image-uploads.store');
            Route::get('image-uploads/{temporaryImageUpload}', [TemporaryImageUploadController::class, 'show'])
                ->name('image-uploads.show');
        });

        Route::get('/', [DashboardController::class, 'index'])
            ->name('dashboard');
        Route::middleware('role:admin,staff,demo')->group(function () {
            Route::resource('inbox', InboxController::class)
                ->parameters(['inbox' => 'communication'])
                ->only(['index', 'show', 'update', 'destroy']);
            Route::patch('inbox/{communication}/reply', [InboxController::class, 'markContacted'])
                ->name('inbox.reply');

            Route::get('visit-bookings', [VisitBookingController::class, 'index'])
                ->name('visit-bookings.index');
            Route::get('visit-bookings/{visitBooking}', [VisitBookingController::class, 'show'])
                ->name('visit-bookings.show');
            Route::patch('visit-bookings/{visitBooking}/status', [VisitBookingController::class, 'updateStatus'])
                ->name('visit-bookings.status');
            Route::patch('visit-bookings/{visitBooking}/notes', [VisitBookingController::class, 'updateNotes'])
                ->name('visit-bookings.notes');
            Route::patch('visit-bookings/{visitBooking}/communication', [VisitBookingController::class, 'recordCommunication'])
                ->name('visit-bookings.communication');
            Route::delete('visit-bookings/{visitBooking}', [VisitBookingController::class, 'destroy'])
                ->name('visit-bookings.destroy');

            Route::resource('categories', CategoryController::class)->except(['show']);
            Route::resource('livestock-categories', LivestockCategoryController::class)->except(['show']);

            Route::get('products/create', [ProductController::class, 'create'])->name('products.create');
            Route::post('products', [ProductController::class, 'store'])->name('products.store');
            Route::delete('products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');
            Route::delete('products/{product}/images', [ProductController::class, 'destroyAllImages'])
                ->name('products.images.destroy-all');
            Route::delete('products/{product}/images/{image}', [ProductController::class, 'destroyImage'])
                ->scopeBindings()
                ->name('products.images.destroy');

            Route::get('livestock/create', [LivestockController::class, 'create'])->name('livestock.create');
            Route::post('livestock', [LivestockController::class, 'store'])->name('livestock.store');
            Route::delete('livestock/{livestock}', [LivestockController::class, 'destroy'])->name('livestock.destroy');
            Route::delete('livestock/{livestock}/images', [LivestockController::class, 'destroyAllImages'])
                ->name('livestock.images.destroy-all');
            Route::delete('livestock/{livestock}/images/{image}', [LivestockController::class, 'destroyImage'])
                ->scopeBindings()
                ->name('livestock.images.destroy');
        });

        Route::middleware('role:admin,staff,editor,demo')->group(function () {
            Route::get('products', [ProductController::class, 'index'])->name('products.index');
            Route::get('products/{product}/edit', [ProductController::class, 'edit'])->name('products.edit');
            Route::put('products/{product}', [ProductController::class, 'update'])->name('products.update');

            Route::get('livestock', [LivestockController::class, 'index'])->name('livestock.index');
            Route::get('livestock/{livestock}/edit', [LivestockController::class, 'edit'])->name('livestock.edit');
            Route::put('livestock/{livestock}', [LivestockController::class, 'update'])->name('livestock.update');
        });

        Route::middleware('role:admin,editor,demo')->group(function () {
            Route::post('news/{blogPost}/content-images', [BlogPostController::class, 'storeContentImage'])
                ->name('news.content-images.store');
            Route::resource('news', BlogPostController::class)
                ->parameters(['news' => 'blogPost'])
                ->except(['show']);
            Route::get('gallery', [GalleryController::class, 'index'])->name('gallery.index');
            Route::get('gallery/sources', [GalleryController::class, 'sources'])->name('gallery.sources.index');
            Route::post('gallery/sources', [GalleryController::class, 'storeSources'])->name('gallery.sources.store');
            Route::get('gallery/uploads/create', [GalleryController::class, 'createUpload'])->name('gallery.uploads.create');
            Route::post('gallery/uploads', [GalleryController::class, 'storeUpload'])->name('gallery.uploads.store');
            Route::get('gallery/{galleryItem}/edit', [GalleryController::class, 'edit'])->name('gallery.edit');
            Route::put('gallery/{galleryItem}', [GalleryController::class, 'update'])->name('gallery.update');
            Route::delete('gallery/{galleryItem}', [GalleryController::class, 'destroy'])->name('gallery.destroy');
            Route::resource('testimonials', TestimonialController::class)->except(['show']);
            Route::resource('faqs', FaqController::class)->except(['show']);
        });

        Route::middleware('role:admin,demo')->group(function () {
            Route::get('site-settings', [SiteSettingController::class, 'edit'])
                ->name('siteSettingsRoutes.edit');
        });

        Route::middleware('role:admin,demo')->group(function () {
            Route::put('site-settings', [SiteSettingController::class, 'update'])
                ->name('siteSettingsRoutes.update');
        });

        Route::middleware('role:admin')->group(function () {
            Route::get('users', [AdminUserController::class, 'index'])->name('users.index');
            Route::post('users', [AdminUserController::class, 'store'])->name('users.store');
            Route::put('users/{user}', [AdminUserController::class, 'update'])->name('users.update');
            Route::patch('users/{user}/disable', [AdminUserController::class, 'disable'])->name('users.disable');
            Route::patch('users/{user}/enable', [AdminUserController::class, 'enable'])->name('users.enable');
            Route::delete('users/{user}', [AdminUserController::class, 'destroy'])->name('users.destroy');
        });
    });

require __DIR__.'/settings.php';

Route::fallback(static fn () => abort(404));
