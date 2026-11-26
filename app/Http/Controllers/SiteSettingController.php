<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSiteSettingRequest;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Spatie\Image\Image;

class SiteSettingController extends Controller
{
    /**
     * Show the form for editing the specified resource.
     */
    public function edit(SiteSetting $siteSetting): Response
    {
        $settings = $this->siteSettings();

        return Inertia::render('admin/siteSettings/Edit', [
            'siteSettings' => [
                ...$settings->toArray(),

                'logo' => $this->imageUrl($settings, 'logo', 'logo'),
                'favicon' => $this->imageUrl($settings, 'favicon', 'favicon'),
                'hero_image' => $this->imageUrl($settings, 'hero', 'hero'),
            ],
        ]);

    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateSiteSettingRequest $request): RedirectResponse
    {
        $settings = $this->siteSettings();

        $data = $request->validated();
        unset($data['logo'], $data['favicon'], $data['hero_image']);

        $settings->fill($data);
        $settings->save();

        if ($request->file('logo') instanceof UploadedFile) {
            $this->storeOptimizedImage($settings, $request->file('logo'), 'logo', 500, 90);
        }

        if ($request->file('favicon') instanceof UploadedFile) {
            $this->storeOptimizedImage($settings, $request->file('favicon'), 'favicon', 64, 90);
        }

        if ($request->file('hero_image') instanceof UploadedFile) {
            $this->storeOptimizedImage($settings, $request->file('hero_image'), 'hero', 1440, 72);
        }

        return back()->with('success', 'Site settings updated.');
    }

    private function siteSettings(): SiteSetting
    {
        return SiteSetting::query()->first()
            ?? SiteSetting::create(['farm_name' => 'Sirjanshil']);
    }

    private function imageUrl(SiteSetting $settings, string $collection, string $conversion): ?string
    {
        return $settings->getFirstMedia($collection)?->getAvailableUrl([$conversion]);
    }

    private function storeOptimizedImage(
        SiteSetting $settings,
        UploadedFile $file,
        string $collection,
        int $maxWidth,
        int $quality,
    ): void {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'site-setting-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary file for image optimization.');
        }

        $optimizedPath = $temporaryPath.'.webp';

        try {
            Image::load($file->getPathname())
                ->width($maxWidth)
                ->format('webp')
                ->quality($quality)
                ->save($optimizedPath);

            $settings
                ->addMedia($optimizedPath)
                ->usingFileName($collection.'.webp')
                ->toMediaCollection($collection);
        } finally {
            if (file_exists($temporaryPath)) {
                unlink($temporaryPath);
            }

            if (file_exists($optimizedPath)) {
                unlink($optimizedPath);
            }
        }
    }
}
