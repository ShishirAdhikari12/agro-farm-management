<?php

namespace App\Http\Controllers;

use App\Models\SiteSetting;
use Inertia\Inertia;

class PublicSiteController extends Controller
{

    private function imageUrl(SiteSetting $settings, string $collection, string $conversion): ?string
    {
        return $settings->getFirstMedia($collection)?->getAvailableUrl([$conversion]);
    }

    public function home()
    {
        $siteSettings = SiteSetting::first();

        return Inertia::render('public/Home', [
            'siteSettings' => $siteSettings ? [
                ...$siteSettings->toArray(),

                'logo' => $this->imageUrl($siteSettings, 'logo', 'logo'),
                'favicon' => $this->imageUrl($siteSettings, 'favicon', 'favicon'),
                'hero_image' => $this->imageUrl($siteSettings, 'hero', 'hero'),
            ] : null,
        ]);
    }
}
