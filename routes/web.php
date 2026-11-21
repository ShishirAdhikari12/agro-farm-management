<?php

use App\Http\Controllers\SiteSettingController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('site-settings', [SiteSettingController::class, 'edit'])
        ->name('siteSettings.edit');

    Route::put('site-settings', [SiteSettingController::class, 'update'])
        ->name('siteSettings.update');
});

require __DIR__.'/settings.php';
