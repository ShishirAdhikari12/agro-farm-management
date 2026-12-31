<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use App\Services\SeoMetadata;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $siteSettings = SiteSetting::query()->first() ?? new SiteSetting([
            'farm_name' => 'Sirjanshil',
        ]);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'siteSettings' => [
                'farm_name' => $siteSettings->getAttribute('farm_name') ?? 'Sirjanshil',
                'tagline' => $siteSettings->getAttribute('tagline'),
                'logo' => $siteSettings->logoUrl(),
                'favicon' => $siteSettings->faviconUrl(),
                'phone' => $siteSettings->getAttribute('phone'),
                'email' => $siteSettings->getAttribute('email'),
                'website' => $siteSettings->getAttribute('website'),
                'address' => $siteSettings->getAttribute('address'),
                'business_hours' => $siteSettings->getAttribute('business_hours'),
                'map_embed_url' => $siteSettings->getAttribute('map_embed_url'),
                'facebook' => $siteSettings->getAttribute('facebook'),
                'instagram' => $siteSettings->getAttribute('instagram'),
                'youtube' => $siteSettings->getAttribute('youtube'),
                'tiktok' => $siteSettings->getAttribute('tiktok'),
                'whatsapp' => $siteSettings->getAttribute('whatsapp'),
            ],
            'seo' => app(SeoMetadata::class)->forRequest($request, $siteSettings),
            'auth' => [
                'user' => $request->user(),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
