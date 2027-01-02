<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use App\Services\TemporaryImageUploadService;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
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

    public function store(
        SaveProductRequest $request,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $data = $request->validated();
        $uploadIds = $data['image_uploads'] ?? [];
        $imageOrder = $data['image_order'] ?? null;
        unset($data['image_uploads'], $data['image_order']);
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        $uploads->readyUploads($uploadIds, $user, 'product');
        if ($imageOrder !== null) {
            $this->validateImageOrder([], $uploadIds, $imageOrder);
        }
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published' ? now() : null;

        $product = DB::transaction(fn (): Product => Product::create($data));
        $this->storeImages($product, $uploadIds, $request, $uploads, $imageOrder);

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

    public function update(
        SaveProductRequest $request,
        Product $product,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $data = $request->validated();

        if ($request->user()->isEditor()) {
            $product->update($data);

            Inertia::flash('toast', [
                'type' => 'success',
                'message' => 'Product SEO metadata updated.',
            ]);

            return to_route('admin.products.edit', $product);
        }

        $uploadIds = $data['image_uploads'] ?? [];
        $imageOrder = $data['image_order'] ?? null;
        unset($data['image_uploads'], $data['image_order']);
        $user = $request->user();
        if (! $user instanceof User) {
            abort(401);
        }
        $uploads->readyUploads($uploadIds, $user, 'product');
        if ($imageOrder !== null) {
            $this->validateImageOrder(
                $product->images()->pluck('id')->map(fn ($id): int => (int) $id)->all(),
                $uploadIds,
                $imageOrder,
            );
        }
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published'
            ? ($product->published_at ?? now())
            : null;

        DB::transaction(fn (): bool => $product->update($data));
        $this->storeImages($product, $uploadIds, $request, $uploads, $imageOrder);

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

    public function destroyAllImages(
        Product $product,
        TemporaryImageUploadService $uploads,
    ): RedirectResponse {
        $uploads->deleteAllCatalogImages('product', $product->id);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'All product images deleted.',
        ]);

        return back();
    }

    /**
     * @param  list<string>  $uploadIds
     * @param  array<int, string>|null  $imageOrder
     */
    private function storeImages(
        Product $product,
        array $uploadIds,
        SaveProductRequest $request,
        TemporaryImageUploadService $uploads,
        ?array $imageOrder = null,
    ): void {
        if ($imageOrder === null) {
            $imageOrder = $product->images()
                ->get()
                ->map(fn (ProductImage $image): string => 'existing:'.$image->id)
                ->all();

            foreach ($uploadIds as $uploadId) {
                $imageOrder[] = 'upload:'.$uploadId;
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

            $user = $request->user();
            if (! in_array($identifier, $uploadIds, true) || ! $user instanceof User) {
                throw ValidationException::withMessages([
                    'image_order' => 'The image order does not match the selected images.',
                ]);
            }

            $this->storeImage($product, $identifier, $sortOrder, $user, $uploads);
        }
    }

    /**
     * @param  array<int, int>  $existingImageIds
     * @param  list<string>  $uploadIds
     * @param  array<int, string>  $imageOrder
     */
    private function validateImageOrder(
        array $existingImageIds,
        array $uploadIds,
        array $imageOrder,
    ): void {
        $orderedExistingImageIds = [];
        $orderedUploadIds = [];

        foreach ($imageOrder as $imageKey) {
            [$type, $identifier] = explode(':', $imageKey, 2);
            if ($type === 'existing') {
                $orderedExistingImageIds[] = (int) $identifier;
            } elseif ($type === 'upload') {
                $orderedUploadIds[] = $identifier;
            }
        }

        sort($existingImageIds, SORT_NUMERIC);
        sort($orderedExistingImageIds, SORT_NUMERIC);
        sort($uploadIds, SORT_STRING);
        sort($orderedUploadIds, SORT_STRING);

        if (
            $existingImageIds !== $orderedExistingImageIds
            || $uploadIds !== $orderedUploadIds
        ) {
            throw ValidationException::withMessages([
                'image_order' => 'The image order does not match the current images.',
            ]);
        }
    }

    private function storeImage(
        Product $product,
        string $uploadId,
        int $sortOrder,
        User $user,
        TemporaryImageUploadService $uploads,
    ): void {
        $productImage = $product->images()->create([
            'image_path' => '',
            'sort_order' => $sortOrder,
        ]);
        try {
            $media = $uploads->attach($uploadId, $user, 'product', $productImage, 'images', 'medium.webp');
            $productImage->update(['image_path' => $media->getPathRelativeToRoot()]);
        } catch (Throwable $exception) {
            $productImage->delete();

            throw $exception;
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
