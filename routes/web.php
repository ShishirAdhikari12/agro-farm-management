<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\SiteSettingController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Route::inertia('dashboard', 'dashboard')->name('dashboard');
});


Route::prefix('admin')
    ->middleware(['auth', 'verified'])
    ->name('admin.')
    ->group(function () {

        Route::get('/', [DashboardController::class, 'index'])
            ->name('dashboard');

        // Route::resource('products', ProductController::class);
    
        // Route::resource('categories', CategoryController::class);
    
        // Route::resource('gallery', GalleryController::class)
        //     ->only(['index', 'store', 'destroy']);
    
        Route::get('site-settings', [SiteSettingController::class, 'edit'])
            ->name('siteSettingsRoutes.edit');

        Route::put('site-settings', [SiteSettingController::class, 'update'])
            ->name('siteSettingsRoutes.update');
    });


require __DIR__ . '/settings.php';
