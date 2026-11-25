<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PublicProductController;
use App\Http\Controllers\PublicSiteController;
use App\Http\Controllers\SiteSettingController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicSiteController::class, 'home'])
    ->name('home');
Route::get('/about', [PublicSiteController::class, 'about'])
    ->name('about');
Route::get('/products', [PublicProductController::class, 'index'])
    ->name('products.index');
Route::get('/products/{product:slug}', [PublicProductController::class, 'show'])
    ->name('products.show');

// Route::inertia('/', 'public/Home')->name('home');
// Route::inertia('/about', 'public/About')->name('about');

Route::prefix('admin')
    ->middleware(['auth', 'verified'])
    ->name('admin.')
    ->group(function () {

        Route::get('/', [DashboardController::class, 'index'])
            ->name('dashboard');

        Route::resource('categories', CategoryController::class)->except(['show']);
        Route::delete('products/{product}/images/{productImage}', [ProductController::class, 'destroyImage'])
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
