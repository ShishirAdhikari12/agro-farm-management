<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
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

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();
        $categoryId = $request->string('category')->toString();
        $status = $request->string('status')->toString();
        $sort = $request->string('sort')->toString();
        $direction = $request->string('direction')->lower()->toString();
        $sortable = ['name', 'category', 'status', 'availability_status', 'updated_at', 'created_at'];

        $products = Product::query()
            ->select([
                'id',
                'category_id',
                'name',
                'slug',
                'availability_status',
                'status',
                'updated_at',
            ])
            ->with([
                'category:id,name',
                'images' => fn (HasMany $query) => $query
                    ->select(['id', 'product_id', 'sort_order'])
                    ->limit(1)
                    ->with('media'),
            ])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%");
                });
            })
            ->when($categoryId !== '', fn ($query) => $query->where('category_id', $categoryId))
            ->when(in_array($status, ['draft', 'published', 'archived'], true), fn ($query) => $query->where('status', $status))
            ->when(
                $sort === 'category',
                fn ($query) => $query->orderBy(
                    Category::query()->select('name')->whereColumn('categories.id', 'products.category_id'),
                    $direction === 'asc' ? 'asc' : 'desc',
                ),
                fn ($query) => $query->orderBy(
                    in_array($sort, $sortable, true) ? $sort : 'updated_at',
                    $direction === 'asc' ? 'asc' : 'desc',
                ),
            )
            ->orderByDesc('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'category' => $product->category?->name,
                'availability_status' => $product->availability_status,
                'status' => $product->status,
                'updated_at' => $product->updated_at?->toDateString(),
                'thumbnail' => $this->imageUrl($product->images->first(), 'thumbnail'),
            ]);

        return Inertia::render('admin/products/Index', [
            'products' => $products,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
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
        return Inertia::render('admin/products/Form', [
            'product' => null,
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(SaveProductRequest $request): RedirectResponse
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

        $product = DB::transaction(fn (): Product => Product::create($data));
        $this->storeImages($product, $uploads, $imageOrder);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $product->status === 'published' ? 'Product published.' : 'Product saved as a draft.',
        ]);

        return to_route('admin.products.index');
    }

    public function edit(Request $request, Product $product): Response
    {
        $product->load('images.media');

        return Inertia::render('admin/products/Form', [
            'product' => [
                ...$product->only([
                    'id',
                    'category_id',
                    'name',
                    'slug',
                    'short_description',
                    'description',
                    'price',
                    'currency',
                    'availability_status',
                    'featured',
                    'status',
                    'seo_title',
                    'seo_description',
                    'seo_keywords',
                ]),
                'images' => $product->images->map(fn (ProductImage $image): array => [
                    'id' => $image->id,
                    'src' => $this->imageUrl($image),
                    'thumbnail' => $this->imageUrl($image, 'thumbnail'),
                    'alt_text' => $image->alt_text,
                ])->all(),
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
            'seoOnly' => $request->user()->isEditor(),
        ]);
    }

    public function update(SaveProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();

        if ($request->user()->isEditor()) {
            $product->update($data);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Product SEO metadata updated.',
            ]);

            return to_route('admin.products.edit', $product);
        }

        $uploads = $data['images'] ?? [];
        $imageOrder = $data['image_order'] ?? null;
        unset($data['images'], $data['image_order']);
        if ($imageOrder !== null) {
            $this->validateImageOrder(
                $product->images()->pluck('id')->map(fn ($id): int => (int) $id)->all(),
                $uploads,
                $imageOrder,
            );
        }
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published'
            ? ($product->published_at ?? now())
            : null;

        DB::transaction(fn (): bool => $product->update($data));
        $this->storeImages($product, $uploads, $imageOrder);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $product->status === 'published' ? 'Product updated.' : 'Draft updated.',
        ]);

        return to_route('admin.products.index');
    }

    public function destroy(Product $product): RedirectResponse
    {
        $product->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product deleted.']);

        return to_route('admin.products.index');
    }

    public function destroyImage(Product $product, ProductImage $image): RedirectResponse
    {
        $product->images()->findOrFail($image->getKey())->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product image deleted.']);

        return back();
    }

    /**
     * @param  array<int, UploadedFile>  $uploads
     * @param  array<int, string>|null  $imageOrder
     */
    private function storeImages(
        Product $product,
        array $uploads,
        ?array $imageOrder = null,
    ): void {
        if ($imageOrder === null) {
            $imageOrder = $product->images()
                ->get()
                ->map(fn (ProductImage $image): string => 'existing:'.$image->id)
                ->all();

            foreach (array_keys($uploads) as $uploadIndex) {
                $imageOrder[] = 'upload:'.$uploadIndex;
            }
        }

        foreach (array_values($imageOrder) as $sortOrder => $imageKey) {
            [$type, $identifier] = explode(':', $imageKey, 2);

            if ($type === 'existing') {
                $product->images()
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

            $this->storeImage($product, $upload, $sortOrder);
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
        Product $product,
        UploadedFile $upload,
        int $sortOrder,
    ): void {
        $temporaryPath = tempnam(sys_get_temp_dir(), 'product-image-');

        if ($temporaryPath === false) {
            throw new RuntimeException('Unable to create a temporary file for product image optimization.');
        }

        $optimizedPath = $temporaryPath.'.webp';
        $productImage = null;

        try {
            ImageProcessor::load($upload->getPathname())
                ->fit(Fit::Max, 1600, 1200)
                ->format('webp')
                ->quality(82)
                ->save($optimizedPath);

            $productImage = $product->images()->create([
                'image_path' => '',
                'sort_order' => $sortOrder,
            ]);

            $media = $productImage
                ->addMedia($optimizedPath)
                ->usingFileName('medium.webp')
                ->toMediaCollection('images');

            $productImage->update(['image_path' => $media->getPathRelativeToRoot()]);
        } catch (Throwable $exception) {
            $productImage?->delete();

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

    private function imageUrl(?ProductImage $image, string $conversion = 'medium'): ?string
    {
        if ($image === null) {
            return null;
        }

        /** @var Media|null $media */
        $media = $image->getFirstMedia('images');

        return $media?->getUrl($conversion);
    }
}
