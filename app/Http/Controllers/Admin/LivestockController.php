<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveLivestockRequest;
use App\Models\Livestock;
use App\Models\LivestockCategory;
use App\Models\LivestockImage;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;
use Spatie\Image\Enums\Fit;
use Spatie\Image\Image as ImageProcessor;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Throwable;

class LivestockController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $categoryId = $request->string('category')->toString();
        $status = $request->string('status')->toString();
        $sort = $request->string('sort')->toString();
        $direction = $request->string('direction')->lower()->toString();
        $sortable = ['name', 'breed', 'gender', 'age', 'status', 'updated_at', 'created_at'];
        $sortDirection = $direction === 'asc' ? 'asc' : 'desc';

        $livestock = Livestock::query()
            ->select([
                'id',
                'livestock_category_id',
                'name',
                'slug',
                'breed',
                'gender',
                'age',
                'status',
                'updated_at',
            ])
            ->with([
                'category:id,name',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'livestock_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('breed', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->when($categoryId !== '', fn ($query) => $query->where('livestock_category_id', $categoryId))
            ->when(in_array($status, ['draft', 'published', 'archived'], true), fn ($query) => $query->where('status', $status))
            ->when(
                $sort === 'category',
                fn ($query) => $query->orderBy(
                    LivestockCategory::query()->select('name')
                        ->whereColumn('livestock_categories.id', 'livestocks.livestock_category_id'),
                    $sortDirection,
                ),
                fn ($query) => $query->orderBy(
                    in_array($sort, $sortable, true) ? $sort : 'updated_at',
                    $sortDirection,
                ),
            )
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Livestock $animal): array => [
                'id' => $animal->id,
                'name' => $animal->name,
                'slug' => $animal->slug,
                'breed' => $animal->breed,
                'gender' => $animal->gender,
                'age' => $animal->age,
                'category' => $animal->category?->name,
                'status' => $animal->status,
                'updated_at' => $animal->updated_at?->toDateString(),
                'thumbnail' => $this->imageUrl($animal->images->first(), 'thumbnail'),
            ]);

        return Inertia::render('admin/livestock/Index', [
            'livestock' => $livestock,
            'categories' => LivestockCategory::query()->orderBy('name')->get(['id', 'name']),
            'filters' => [
                'search' => $search,
                'category' => $categoryId,
                'status' => $status,
                'sort' => $sort,
                'direction' => $direction,
            ],
            'canManageCatalog' => ! $request->user()->isEditor(),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/livestock/Form', [
            'livestock' => null,
            'categories' => $this->categoryOptions(),
        ]);
    }

    public function store(SaveLivestockRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $uploads = $data['images'] ?? [];
        $imageOrder = $data['image_order'] ?? null;
        unset($data['images'], $data['image_order']);
        if ($imageOrder !== null) {
            $this->validateImageOrder([], $uploads, $imageOrder);
        }
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published' ? now() : null;

        $livestock = DB::transaction(fn (): Livestock => Livestock::create($data));
        $this->storeImages($livestock, $uploads, $imageOrder);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $livestock->status === 'published' ? 'Livestock published.' : 'Livestock saved as a draft.',
        ]);

        return to_route('admin.livestock.index');
    }

    public function edit(Request $request, Livestock $livestock): Response
    {
        $livestock->load('images.media');

        return Inertia::render('admin/livestock/Form', [
            'livestock' => [
                ...$livestock->only([
                    'id',
                    'livestock_category_id',
                    'name',
                    'slug',
                    'breed',
                    'gender',
                    'age',
                    'health_status',
                    'description',
                    'featured',
                    'status',
                    'seo_title',
                    'seo_description',
                    'seo_keywords',
                ]),
                'images' => $livestock->images->map(fn (LivestockImage $image): array => [
                    'id' => $image->id,
                    'src' => $this->imageUrl($image),
                    'thumbnail' => $this->imageUrl($image, 'thumbnail'),
                    'alt_text' => $image->alt_text,
                ])->all(),
            ],
            'categories' => $this->categoryOptions(),
            'seoOnly' => $request->user()->isEditor(),
        ]);
    }

    public function update(SaveLivestockRequest $request, Livestock $livestock): RedirectResponse
    {
        $data = $request->validated();

        if ($request->user()->isEditor()) {
            $livestock->update($data);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Livestock SEO metadata updated.',
            ]);

            return to_route('admin.livestock.edit', $livestock);
        }

        $uploads = $data['images'] ?? [];
        $imageOrder = $data['image_order'] ?? null;
        unset($data['images'], $data['image_order']);
        if ($imageOrder !== null) {
            $this->validateImageOrder(
                $livestock->images()->pluck('id')->map(fn ($id): int => (int) $id)->all(),
                $uploads,
                $imageOrder,
            );
        }
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published'
            ? ($livestock->published_at ?? now())
            : null;

        DB::transaction(fn (): bool => $livestock->update($data));
        $this->storeImages($livestock, $uploads, $imageOrder);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $livestock->status === 'published' ? 'Livestock updated.' : 'Draft updated.',
        ]);

        return to_route('admin.livestock.index');
    }

    public function destroy(Livestock $livestock): RedirectResponse
    {
        $livestock->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livestock deleted.']);

        return to_route('admin.livestock.index');
    }

    public function destroyImage(Livestock $livestock, LivestockImage $image): RedirectResponse
    {
        $livestock->images()->findOrFail($image->getKey())->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livestock image deleted.']);

        return back();
    }

    /**
     * @return array<int, array{id: int, name: string}>
     */
    private function categoryOptions(): array
    {
        return LivestockCategory::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name'])
            ->toArray();
    }

    /**
     * @param  array<int, UploadedFile>  $uploads
     * @param  array<int, string>|null  $imageOrder
     */
    private function storeImages(
        Livestock $livestock,
        array $uploads,
        ?array $imageOrder = null,
    ): void {
        if ($imageOrder === null) {
            $imageOrder = $livestock->images()
                ->get()
                ->map(fn (LivestockImage $image): string => 'existing:'.$image->id)
                ->all();

            foreach (array_keys($uploads) as $uploadIndex) {
                $imageOrder[] = 'upload:'.$uploadIndex;
            }
        }

        foreach (array_values($imageOrder) as $sortOrder => $imageKey) {
            [$type, $identifier] = explode(':', $imageKey, 2);

            if ($type === 'existing') {
                $livestock->images()
                    ->findOrFail((int) $identifier)
                    ->update(['sort_order' => $sortOrder]);

                continue;
            }

            $upload = $uploads[(int) $identifier] ?? null;
            if (! $upload instanceof UploadedFile) {
                throw ValidationException::withMessages([
                    'image_order' => 'The image order does not match the selected images.',
                ]);
            }

            $this->storeImage($livestock, $upload, $sortOrder);
        }
    }

    /**
     * @param  array<int, int>  $existingImageIds
     * @param  array<int, UploadedFile>  $uploads
     * @param  array<int, string>  $imageOrder
     */
    private function validateImageOrder(
        array $existingImageIds,
        array $uploads,
        array $imageOrder,
    ): void {
        $orderedExistingImageIds = [];
        $orderedUploadIndices = [];

        foreach ($imageOrder as $imageKey) {
            [$type, $identifier] = explode(':', $imageKey, 2);
            if ($type === 'existing') {
                $orderedExistingImageIds[] = (int) $identifier;
            } else {
                $orderedUploadIndices[] = (int) $identifier;
            }
        }

        $expectedUploadIndices = array_map('intval', array_keys($uploads));
        sort($existingImageIds, SORT_NUMERIC);
        sort($orderedExistingImageIds, SORT_NUMERIC);
        sort($expectedUploadIndices, SORT_NUMERIC);
        sort($orderedUploadIndices, SORT_NUMERIC);

        if (
            $existingImageIds !== $orderedExistingImageIds
            || $expectedUploadIndices !== $orderedUploadIndices
        ) {
            throw ValidationException::withMessages([
                'image_order' => 'The image order does not match the current images.',
            ]);
        }
    }

    private function storeImage(
        Livestock $livestock,
        UploadedFile $upload,
        int $sortOrder,
    ): void {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'livestock-image-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary file for livestock image optimization.');
        }

        $optimizedPath = $temporaryPath.'.webp';
        $livestockImage = null;

        try {
            ImageProcessor::load($upload->getPathname())
                ->fit(Fit::Max, 1600, 1200)
                ->format('webp')
                ->quality(82)
                ->save($optimizedPath);

            $livestockImage = $livestock->images()->create([
                'image_path' => '',
                'alt_text' => $livestock->name,
                'sort_order' => $sortOrder,
            ]);

            $media = $livestockImage
                ->addMedia($optimizedPath)
                ->usingFileName('medium.webp')
                ->toMediaCollection('images');

            $livestockImage->update(['image_path' => $media->getPathRelativeToRoot()]);
        } catch (Throwable $exception) {
            $livestockImage?->delete();

            throw $exception;
        } finally {
            if (file_exists($temporaryPath)) {
                unlink($temporaryPath);
            }

            if (file_exists($optimizedPath)) {
                unlink($optimizedPath);
            }
        }
    }

    private function imageUrl(?LivestockImage $image, string $conversion = 'medium'): ?string
    {
        if ($image === null) {
            return null;
        }

        /** @var Media|null $media */
        $media = $image->getFirstMedia('images');

        return $media?->getUrl($conversion);
    }
}
