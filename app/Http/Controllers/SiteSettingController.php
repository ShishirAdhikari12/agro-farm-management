<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSiteSettingRequest;
use App\Models\SiteSetting;
// use Illuminate\Http\Request;
use Inertia\Inertia;

class SiteSettingController extends Controller
{
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(SiteSetting $siteSetting)
    {
        $settings = $this->siteSettings();

        return Inertia::render('siteSettings/Edit', [
            'siteSettings' => [
                ...$settings->toArray(),

                'logo' => $settings->getFirstMediaUrl('logo', 'logo') ?: null,
                'favicon' => $settings->getFirstMediaUrl('favicon', 'favicon') ?: null,
                'hero_image' => $settings->getFirstMediaUrl('hero', 'hero') ?: null,
            ],
        ]);

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSiteSettingRequest $request)
    {
        $settings = $this->siteSettings();

        $data = $request->validated();
        unset($data['logo'], $data['favicon'], $data['hero_image']);

        $settings->fill($data);
        $settings->save();

        // Logo upload
        if ($request->hasFile('logo')) {
            $settings
                ->addMediaFromRequest('logo')
                ->toMediaCollection('logo');
        }

        // Favicon upload
        if ($request->hasFile('favicon')) {
            $settings
                ->addMediaFromRequest('favicon')
                ->toMediaCollection('favicon');
        }

        // Hero upload
        if ($request->hasFile('hero_image')) {
            $settings
                ->addMediaFromRequest('hero_image')
                ->toMediaCollection('hero');
        }

        return back()->with('success', 'Site settings updated.');
    }

    private function siteSettings(): SiteSetting
    {
        return SiteSetting::query()->first()
            ?? SiteSetting::create(['farm_name' => 'Sirjanshil']);
    }
}
