<?php

namespace App\Providers;

use App\Http\Responses\LoginResponse as AppLoginResponse;
use App\Http\Responses\TwoFactorLoginResponse as AppTwoFactorLoginResponse;
use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Inertia\ExceptionResponse;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;
use Laravel\Fortify\Contracts\TwoFactorLoginResponse as TwoFactorLoginResponseContract;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(LoginResponseContract::class, AppLoginResponse::class);
        $this->app->singleton(TwoFactorLoginResponseContract::class, AppTwoFactorLoginResponse::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {

        if (App::environment('production')) {
            URL::forceScheme('https');
        }

        Relation::morphMap([
            'product' => Product::class,
            'livestock' => Livestock::class,
            'blog' => BlogPost::class,
        ]);

        Inertia::handleExceptionsUsing(static function (ExceptionResponse $response): ?ExceptionResponse {
            $status = $response->statusCode();
            $request = $response->request;

            if (
                ! \in_array($status, [403, 404, 500], true)
                || $request->expectsJson()
                || $request->is('api/*')
            ) {
                return null;
            }

            $isAdminRequest = $request->user() !== null
                && $request->is('admin', 'admin/*');
            $farmName = config('app.name');

            if (! \is_string($farmName) || trim($farmName) === '' || $farmName === 'Laravel') {
                $farmName = 'Sirjanshil Agriculture & Livestock Farm';
            }

            $logoUrl = asset('logo.svg');
            $homeUrl = route('home');

            return $response->render('errors/Status', [
                'status' => $status,
                'farmName' => $farmName,
                'logoUrl' => $logoUrl,
                'homeHref' => $homeUrl,
                'actionHref' => $isAdminRequest ? route('admin.dashboard') : $homeUrl,
                'actionLabel' => $isAdminRequest ? 'Return to dashboard' : 'Return to homepage',
                'siteSettings' => [
                    'farm_name' => $farmName,
                    'logo' => $logoUrl,
                    'favicon' => asset('favicon.svg'),
                    'phone' => null,
                    'email' => null,
                    'website' => null,
                    'address' => null,
                    'business_hours' => null,
                    'map_embed_url' => null,
                    'facebook' => null,
                    'instagram' => null,
                    'youtube' => null,
                    'tiktok' => null,
                    'whatsapp' => null,
                ],
            ]);
        });

        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(
            fn (): ?Password => app()->isProduction()
                ? Password::min(12)
                    ->mixedCase()
                    ->letters()
                    ->numbers()
                    ->symbols()
                    ->uncompromised()
                : null,
        );
    }
}
