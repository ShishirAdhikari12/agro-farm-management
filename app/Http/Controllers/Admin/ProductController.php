<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\SaveProductRequest;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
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
            ->with(['category:id,name', 'images.media'])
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
        unset($data['images']);
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published' ? now() : null;

        $product = DB::transaction(fn (): Product => Product::create($data));
        $this->storeImages($product, $uploads);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $product->status === 'published' ? 'Product published.' : 'Product saved as a draft.',
        ]);

        return to_route('admin.products.index');
    }

    public function edit(Product $product): Response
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
                ]),
                'images' => $product->images->map(fn (ProductImage $image): array => [
                    'id' => $image->id,
                    'src' => $this->imageUrl($image),
                    'thumbnail' => $this->imageUrl($image, 'thumbnail'),
                    'alt_text' => $image->alt_text,
                ])->all(),
            ],
            'categories' => Category::query()->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(SaveProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $uploads = $data['images'] ?? [];
        unset($data['images']);
        $data['featured'] = $request->boolean('featured');
        $data['published_at'] = $data['status'] === 'published'
            ? ($product->published_at ?? now())
            : null;

        DB::transaction(fn (): bool => $product->update($data));
        $this->storeImages($product, $uploads);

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

    public function destroyImage(Product $product, ProductImage $productImage): RedirectResponse
    {
        $product->images()->findOrFail($productImage->getKey())->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product image deleted.']);

        return back();
    }

    /**
     * @param  array<int, UploadedFile>  $uploads
     */
    private function storeImages(Product $product, array $uploads): void
    {
        foreach ($uploads as $upload) {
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
                    'sort_order' => (int) $product->images()->max('sort_order') + 1,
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
    }

    private function imageUrl(?ProductImage $image, string $conversion = ''): ?string
    {
        if ($image === null) {
            return null;
        }

        /** @var Media|null $media */
        $media = $image->getFirstMedia('images');

        return $media?->getUrl($conversion);
    }
}
