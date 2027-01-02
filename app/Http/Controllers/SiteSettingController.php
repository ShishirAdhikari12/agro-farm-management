<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSiteSettingRequest;
use App\Models\SiteSetting;
use App\Models\User;
use App\Services\TemporaryImageUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class SiteSettingController extends Controller
{
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(): Response
    {
        $settings = SiteSetting::query()->first()
            ?? new SiteSetting(['farm_name' => 'Sirjanshil']);

        return Inertia::render('admin/siteSettings/Edit', [
            'siteSettings' => [
                ...$settings->toArray(),

                'logo' => $settings->logoUrl(),
                'favicon' => $settings->faviconUrl(),
                'hero_image' => $settings->heroImageUrl(),
            ],
        ]);

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(
        UpdateSiteSettingRequest $request,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $settings = $this->siteSettings();

        $data = $request->validated();
        $imageUploadIds = [
            'logo' => $data['logo_upload_id'] ?? null,
            'favicon' => $data['favicon_upload_id'] ?? null,
            'hero_image' => $data['hero_image_upload_id'] ?? null,
        ];
        unset(
            $data['logo_upload_id'],
            $data['favicon_upload_id'],
            $data['hero_image_upload_id'],
        );

        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        foreach ($imageUploadIds as $attribute => $uploadId) {
            if (is_string($uploadId)) {
                $purpose = match ($attribute) {
                    'logo' => 'site-logo',
                    'favicon' => 'site-favicon',
                    default => 'site-hero',
                };
                $uploads->readyUploads([$uploadId], $user, $purpose);
            }
        }

        $settings->fill($data);
        $settings->save();

        foreach ($imageUploadIds as $attribute => $uploadId) {
            if (! is_string($uploadId)) {
                continue;
            }

            $purpose = match ($attribute) {
                'logo' => 'site-logo',
                'favicon' => 'site-favicon',
                default => 'site-hero',
            };
            $filename = $attribute === 'hero_image' ? 'hero' : $attribute;
            $storedImage = $uploads->copySiteSettingImage($uploadId, $user, $purpose, $filename);
            $previousPath = $settings->getAttribute($attribute);

            $settings->forceFill([$attribute => $storedImage['path']])->save();

            if (
                is_string($previousPath)
                && str_starts_with($previousPath, 'site-settings/')
                && $previousPath !== $storedImage['path']
                && Storage::disk('public')->exists($previousPath)
                && ! Storage::disk('public')->delete($previousPath)
            ) {
                throw new RuntimeException('Unable to remove the previous site image from the public disk.');
            }
        }

        return back()->with('success', 'Site settings updated.');
    }

    private function siteSettings(): SiteSetting
    {
        return SiteSetting::query()->first()
            ?? SiteSetting::create(['farm_name' => 'Sirjanshil']);
    }
}
