<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateSiteSettingRequest;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Spatie\Image\Image;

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
    public function update(UpdateSiteSettingRequest $request): RedirectResponse
    {
        $settings = $this->siteSettings();

        $data = $request->validated();
        unset($data['logo'], $data['favicon'], $data['hero_image']);

        $settings->fill($data);
        $settings->save();

        if ($request->file('logo') instanceof UploadedFile) {
            $this->storeImage($settings, $request->file('logo'), 'logo', 'logo', 500, 90);
        }

        if ($request->file('favicon') instanceof UploadedFile) {
            $this->storeImage($settings, $request->file('favicon'), 'favicon', 'favicon', 64, 90);
        }

        if ($request->file('hero_image') instanceof UploadedFile) {
            $this->storeImage($settings, $request->file('hero_image'), 'hero_image', 'hero', 1280, 60);
        }

        return back()->with('success', 'Site settings updated.');
    }

    private function siteSettings(): SiteSetting
    {
        return SiteSetting::query()->first()
            ?? SiteSetting::create(['farm_name' => 'Sirjanshil']);
    }

    private function storeImage(
        SiteSetting $settings,
        UploadedFile $file,
        string $attribute,
        string $filename,
        int $maxWidth,
        int $quality,
    ): void {
        $extension = strtolower($file->getClientOriginalExtension());
        $disk = Storage::disk('public');

        if (in_array($extension, ['svg', 'ico'], true)) {
            $storedPath = $disk->putFileAs(
                'site-settings',
                $file,
                $filename.'.'.$extension,
            );

            if ($storedPath === false) {
                throw new RuntimeException('Unable to store the uploaded site image.');
            }
        } else {
            $storedPath = 'site-settings/'.$filename.'.webp';

            $disk->makeDirectory('site-settings');

            if (! $disk->directoryExists('site-settings')) {
                throw new RuntimeException('Unable to create the site image directory on the public disk.');
            }

            Image::load($file->getPathname())
                ->width($maxWidth)
                ->format('webp')
                ->quality($quality)
                ->save($disk->path($storedPath));

            if (! $disk->exists($storedPath)) {
                throw new RuntimeException('The optimized site image was not written to the public disk.');
            }

            if ($filename === 'hero') {
                $responsivePath = 'site-settings/hero-small.webp';

                Image::load($file->getPathname())
                    ->width(640)
                    ->format('webp')
                    ->quality($quality)
                    ->save($disk->path($responsivePath));

                if (! $disk->exists($responsivePath)) {
                    throw new RuntimeException('The responsive hero image was not written to the public disk.');
                }
            }
        }

        $previousPath = $settings->getAttribute($attribute);
        $settings->forceFill([$attribute => $storedPath])->save();

        if (is_string($previousPath)
            && str_starts_with($previousPath, 'site-settings/')
            && $previousPath !== $storedPath
            && $disk->exists($previousPath)
            && ! $disk->delete($previousPath)) {
            throw new RuntimeException('Unable to remove the previous site image from the public disk.');
        }
    }
}
