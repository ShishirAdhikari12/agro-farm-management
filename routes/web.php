<?php

use App\Http\Controllers\Admin\BlogPostController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\FaqController;
use App\Http\Controllers\Admin\InboxController;
use App\Http\Controllers\Admin\LivestockCategoryController;
use App\Http\Controllers\Admin\LivestockController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\TestimonialController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicContactController;
use App\Http\Controllers\PublicInquiryController;
use App\Http\Controllers\PublicLivestockController;
use App\Http\Controllers\PublicNewsController;
use App\Http\Controllers\PublicProductController;
use App\Http\Controllers\PublicSiteController;
use App\Http\Controllers\SiteSettingController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicSiteController::class, 'home'])
    ->name('home');
Route::get('/about', [PublicSiteController::class, 'about'])
    ->name('about');
Route::get('/contact', [PublicSiteController::class, 'contact'])
    ->name('contact');
Route::get('/faq', [PublicSiteController::class, 'faq'])
    ->name('faq');
Route::get('/news', [PublicNewsController::class, 'index'])
    ->name('news.index');
Route::get('/news/{blogPost:slug}', [PublicNewsController::class, 'show'])
    ->name('news.show');
Route::post('/contact', [PublicContactController::class, 'store'])
    ->name('contact.store');
Route::post('/products/{product:slug}/inquiries', [PublicInquiryController::class, 'storeProduct'])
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
    ->name('livestock.inquiries.store');

// Route::inertia('/', 'public/Home')->name('home');
// Route::inertia('/about', 'public/About')->name('about');

Route::prefix('admin')
    ->middleware(['auth', 'verified'])
    ->name('admin.')
    ->group(function () {

        Route::get('/', [DashboardController::class, 'index'])
            ->name('dashboard');
        Route::resource('inbox', InboxController::class)
            ->parameters(['inbox' => 'communication'])
            ->only(['index', 'show', 'update', 'destroy']);
        Route::patch('inbox/{communication}/reply', [InboxController::class, 'markContacted'])
            ->name('inbox.reply');

        Route::post('news/{blogPost}/content-images', [BlogPostController::class, 'storeContentImage'])
            ->name('news.content-images.store');
        Route::resource('news', BlogPostController::class)
            ->parameters(['news' => 'blogPost'])
            ->except(['show']);
        Route::resource('testimonials', TestimonialController::class)->except(['show']);
        Route::resource('faqs', FaqController::class)->except(['show']);
        Route::resource('categories', CategoryController::class)->except(['show']);
        Route::delete('livestock/{livestock}/images/{image}', [LivestockController::class, 'destroyImage'])
            ->scopeBindings()
            ->name('livestock.images.destroy');
        Route::resource('livestock', LivestockController::class)->except(['show']);
        Route::resource('livestock-categories', LivestockCategoryController::class)->except(['show']);
        Route::delete('products/{product}/images/{image}', [ProductController::class, 'destroyImage'])
            ->scopeBindings()
            ->name('products.images.destroy');
        Route::resource('products', ProductController::class)->except(['show']);

        // Route::resource('gallery', GalleryController::class)
        //     ->only(['index', 'store', 'destroy']);

        Route::get('site-settings', [SiteSettingController::class, 'edit'])
            ->name('siteSettingsRoutes.edit');

        Route::put('site-settings', [SiteSettingController::class, 'update'])
            ->name('siteSettingsRoutes.update');
    });

require __DIR__.'/settings.php';
