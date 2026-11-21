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
        $settings = SiteSetting::firstOrCreate([
            'farm_name' => 'Sirjanshil',
        ]);

        return Inertia::render('siteSettings/Edit', [
            'settings' => [
                ...$settings->toArray(),

                'logo' => $settings->getFirstMediaUrl('logo') ?: null,
                'favicon' => $settings->getFirstMediaUrl('favicon') ?: null,
                'hero_image' => $settings->getFirstMediaUrl('hero') ?: null,
            ],
        ]);

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSiteSettingRequest $request)
    {
        $settings = SiteSetting::firstOrCreate([
            'farm_name' => 'Sirjanshil',
        ]);

        // Update text fields
        $settings->update(
            $request->safe()->except([
                'logo',
                'favicon',
                'hero_image',
            ])
        );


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

}
