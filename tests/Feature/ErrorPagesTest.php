<?php

use App\Models\User;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

test('unknown paths render the branded not found page', function () {
    $this->get('/page-that-does-not-exist')
        ->assertNotFound()
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/Status')
            ->where('status', 404)
            ->where('actionHref', route('home'))
            ->where('actionLabel', 'Return to homepage')
            ->where('farmName', 'Sirjanshil Agriculture & Livestock Farm')
            ->where('siteSettings.farm_name', 'Sirjanshil Agriculture & Livestock Farm'),
        );
});

test('forbidden pages return users to the dashboard or homepage by context', function () {
    Route::get('/admin/error-test-forbidden', static fn () => abort(403));
    Route::get('/error-test-forbidden', static fn () => abort(403));

    $this->actingAs(User::factory()->create())
        ->get('/admin/error-test-forbidden')
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/Status')
            ->where('status', 403)
            ->where('actionHref', route('admin.dashboard'))
            ->where('actionLabel', 'Return to dashboard'),
        );

    $this->get('/error-test-forbidden')
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/Status')
            ->where('status', 403)
            ->where('actionHref', route('home'))
            ->where('actionLabel', 'Return to homepage'),
        );
});

test('server errors render a safe page without exposing exception details', function () {
    Route::get('/error-test-server', static function (): never {
        throw new RuntimeException('Sensitive internal exception details');
    });

    config(['app.debug' => true]);

    $this->get('/error-test-server')
        ->assertInternalServerError()
        ->assertDontSee('Sensitive internal exception details')
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/Status')
            ->where('status', 500)
            ->where('actionHref', route('home'))
            ->where('actionLabel', 'Return to homepage'),
        );
});
