import { Head, Link, router, useForm } from '@inertiajs/react';
import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import SeoFields from '@/components/admin/SeoFields';
import SortableImageGallery, {
    type SortableImageItem,
} from '@/components/SortableImageGallery';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import categoryRoutes from '@/routes/admin/categories';
import productImageRoutes from '@/routes/admin/products/images';
import productRoutes from '@/routes/admin/products';
import { useImageUploads } from '@/hooks/use-image-uploads';

type ExistingImage = {
    id: number;
    src: string | null;
    thumbnail: string | null;
    alt_text: string | null;
};

type ProductFormData = {
    id: number;
    category_id: number | null;
    name: string;
    slug: string;
    short_description: string | null;
    description: string | null;
    price: string | null;
    currency: string | null;
    availability_status: string;
    featured: boolean;
    status: string;
    seo_title: string | null;
    seo_description: string | null;
    seo_keywords: string | null;
    images: ExistingImage[];
};

type Props = {
    product: ProductFormData | null;
    categories: { id: number; name: string }[];
    seoOnly?: boolean;
};

export default function Form({ product, categories, seoOnly = false }: Props) {
    const [slugEdited, setSlugEdited] = useState(Boolean(product));
    const [deletingAllImages, setDeletingAllImages] = useState(false);
    const imageUploads = useImageUploads('product', product?.id);
    const form = useForm({
        name: product?.name ?? '',
        slug: product?.slug ?? '',
        category_id: product?.category_id ? String(product.category_id) : '',
        short_description: product?.short_description ?? '',
        description: product?.description ?? '',
        price: product?.price ?? '',
        currency: product?.currency ?? 'NPR',
        availability_status: product?.availability_status ?? 'available',
        featured: product?.featured ?? false,
        status: product?.status ?? 'draft',
        seo_title: product?.seo_title ?? '',
        seo_description: product?.seo_description ?? '',
        seo_keywords: product?.seo_keywords ?? '',
        image_uploads: [] as string[],
        image_order: (product?.images ?? []).map(
            (image) => `existing:${image.id}`,
        ),
    });

    const imageGalleryItems: SortableImageItem[] =
        form.data.image_order.flatMap<SortableImageItem>((token) => {
            const [type, identifier] = token.split(':');

            if (type === 'existing' && product) {
                const image = product.images.find(
                    (candidate) => candidate.id === Number(identifier),
                );

                return image
                    ? [
                          {
                              token,
                              existingId: image.id,
                              src: image.thumbnail ?? image.src,
                              alt: image.alt_text ?? product.name,
                          },
                      ]
                    : [];
            }

            if (type === 'upload') {
                const upload = imageUploads.items.find(
                    (item) => item.key === identifier,
                );

                return upload
                    ? [
                          {
                              token,
                              existingId: upload.attachedImageId ?? undefined,
                              src: upload.processedUrl ?? upload.previewUrl,
                              alt: upload.file.name,
                              status: upload.status,
                              error: upload.error,
                          },
                      ]
                    : [];
            }

            return [];
        });

    function submit(status = form.data.status) {
        if (imageUploads.hasPending || imageUploads.hasErrors) {
            return;
        }

        const url = product
            ? productRoutes.update({ product: product.id }).url
            : productRoutes.store().url;

        form.transform((data) => ({
            ...data,
            image_uploads: imageUploads.readyIds,
            image_order: data.image_order.map((token) => {
                const [type, identifier] = token.split(':');
                const stagedUpload = imageUploads.items.find(
                    (item) => item.key === identifier,
                );

                if (type !== 'upload' || !stagedUpload) {
                    return token;
                }

                if (stagedUpload.attachedImageId !== null) {
                    return `existing:${stagedUpload.attachedImageId}`;
                }

                return stagedUpload.uploadId
                    ? `upload:${stagedUpload.uploadId}`
                    : token;
            }),
            status,
            ...(product ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true });
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submit();
    }

    function removeImage(imageId: number) {
        if (product && window.confirm('Delete this product image?')) {
            const attachedUploadKeys = imageUploads.items
                .filter((item) => item.attachedImageId === imageId)
                .map((item) => `upload:${item.key}`);

            router.delete(
                productImageRoutes.destroy({
                    product: product.id,
                    image: imageId,
                }).url,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        imageUploads.items
                            .filter((item) => item.attachedImageId === imageId)
                            .forEach((item) =>
                                imageUploads.removeItem(item.key),
                            );
                        form.setData(
                            'image_order',
                            form.data.image_order.filter(
                                (token) =>
                                    token !== `existing:${imageId}` &&
                                    !attachedUploadKeys.includes(token),
                            ),
                        );
                    },
                },
            );
        }
    }

    function removeStagedImage(token: string) {
        const key = token.slice('upload:'.length);
        imageUploads.removeItem(key);
        form.setData(
            'image_order',
            form.data.image_order.filter((item) => item !== token),
        );
    }

    function deleteAllImages() {
        if (
            !product ||
            !window.confirm(
                'Delete all product images and cancel any uploads still processing? This cannot be undone.',
            )
        ) {
            return;
        }

        router.delete(
            productImageRoutes.destroyAll({ product: product.id }).url,
            {
                preserveScroll: true,
                onStart: () => setDeletingAllImages(true),
                onSuccess: () => {
                    imageUploads.clear();
                    form.setData('image_order', []);
                },
                onFinish: () => setDeletingAllImages(false),
            },
        );
    }

    if (seoOnly && product) {
        return (
            <>
                <Head title={`Edit SEO for ${product.name}`} />
                <div className="flex flex-col gap-6 p-4 sm:p-6">
                    <Heading
                        title={`SEO: ${product.name}`}
                        description="Update search and social metadata for this product."
                    />
                    <form
                        onSubmit={handleSubmit}
                        className="grid gap-6 xl:max-w-3xl"
                    >
                        <SeoFields
                            values={{
                                seo_title: form.data.seo_title,
                                seo_description: form.data.seo_description,
                                seo_keywords: form.data.seo_keywords,
                            }}
                            errors={form.errors}
                            onChange={(field, value) =>
                                form.setData(field, value)
                            }
                        />
                        <div className="flex justify-end gap-3">
                            <Button asChild variant="outline">
                                <Link href={productRoutes.index().url}>
                                    Cancel
                                </Link>
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing ? 'Saving...' : 'Save SEO'}
                            </Button>
                        </div>
                    </form>
                </div>
            </>
        );
    }

    return (
        <>
            <Head title={product ? 'Edit product' : 'Create product'} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title={product ? 'Edit product' : 'Create product'}
                    description="Add a product to your public catalog."
                />

                <form
                    onSubmit={handleSubmit}
                    className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
                >
                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Product information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Product name *</Label>
                                    <Input
                                        id="name"
                                        value={form.data.name}
                                        onChange={(event) => {
                                            const name = event.target.value;
                                            form.setData('name', name);
                                            if (!slugEdited) {
                                                form.setData(
                                                    'slug',
                                                    name
                                                        .toLowerCase()
                                                        .trim()
                                                        .replace(
                                                            /[^a-z0-9]+/g,
                                                            '-',
                                                        )
                                                        .replace(/^-|-$/g, ''),
                                                );
                                            }
                                        }}
                                        required
                                    />
                                    <InputError message={form.errors.name} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="slug">URL slug *</Label>
                                    <Input
                                        id="slug"
                                        value={form.data.slug}
                                        onChange={(event) => {
                                            setSlugEdited(true);
                                            form.setData(
                                                'slug',
                                                event.target.value,
                                            );
                                        }}
                                        required
                                    />
                                    <InputError message={form.errors.slug} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="short_description">
                                        Short description
                                    </Label>
                                    <Textarea
                                        id="short_description"
                                        rows={2}
                                        value={form.data.short_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'short_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.short_description}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="description">
                                        Description
                                    </Label>
                                    <Textarea
                                        id="description"
                                        rows={5}
                                        value={form.data.description}
                                        onChange={(event) =>
                                            form.setData(
                                                'description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.description}
                                    />
                                </div>
                                <section className="space-y-3">
                                    <div>
                                        <h2 className="text-sm font-medium">
                                            Product images
                                        </h2>
                                        <p className="text-xs text-muted-foreground">
                                            Each image is optimized in the
                                            background as soon as it is
                                            selected. Drag images to reorder;
                                            the first image is the primary
                                            thumbnail.
                                        </p>
                                    </div>
                                    <SortableImageGallery
                                        items={imageGalleryItems}
                                        onReorder={(items) =>
                                            form.setData(
                                                'image_order',
                                                items.map((item) => item.token),
                                            )
                                        }
                                        onDelete={removeImage}
                                        onRemove={removeStagedImage}
                                        preventPendingRemove={Boolean(product)}
                                        onRetry={(token) =>
                                            imageUploads.retry(
                                                token.slice('upload:'.length),
                                            )
                                        }
                                    />
                                    <div className="flex flex-wrap items-center gap-3">
                                        {product && (
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                disabled={
                                                    deletingAllImages ||
                                                    imageGalleryItems.length ===
                                                        0
                                                }
                                                onClick={deleteAllImages}
                                            >
                                                <Trash2 aria-hidden="true" />
                                                {deletingAllImages
                                                    ? 'Deleting images...'
                                                    : 'Delete all images'}
                                            </Button>
                                        )}
                                        <Label
                                            htmlFor="images"
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-4 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
                                        >
                                            <ImagePlus
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            Add images
                                        </Label>
                                    </div>
                                    <Input
                                        id="images"
                                        className="sr-only"
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        onChange={(event) => {
                                            const selectedFiles = Array.from(
                                                event.currentTarget.files ?? [],
                                            );
                                            const keys =
                                                imageUploads.addFiles(
                                                    selectedFiles,
                                                );

                                            form.setData('image_order', [
                                                ...form.data.image_order,
                                                ...keys.map(
                                                    (key) => `upload:${key}`,
                                                ),
                                            ]);
                                            event.currentTarget.value = '';
                                        }}
                                    />
                                    {imageUploads.hasPending && (
                                        <p className="text-sm text-muted-foreground">
                                            Uploading and processing each
                                            selected image...
                                        </p>
                                    )}
                                    <InputError
                                        message={form.errors.image_uploads}
                                    />
                                </section>
                            </CardContent>
                        </Card>

                        <SeoFields
                            values={{
                                seo_title: form.data.seo_title,
                                seo_description: form.data.seo_description,
                                seo_keywords: form.data.seo_keywords,
                            }}
                            errors={form.errors}
                            onChange={(field, value) =>
                                form.setData(field, value)
                            }
                        />
                    </div>

                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Publishing</CardTitle>
                            <CardDescription>
                                Choose how this product appears in your catalog.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <Select
                                    value={form.data.status}
                                    onValueChange={(value) =>
                                        form.setData('status', value)
                                    }
                                >
                                    <SelectTrigger id="status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="draft">
                                            Draft
                                        </SelectItem>
                                        <SelectItem value="published">
                                            Published
                                        </SelectItem>
                                        <SelectItem value="archived">
                                            Archived
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.status} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="category_id">Category</Label>
                                <Select
                                    value={form.data.category_id || 'none'}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'category_id',
                                            value === 'none' ? '' : value,
                                        )
                                    }
                                >
                                    <SelectTrigger id="category_id">
                                        <SelectValue placeholder="Choose a category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            No category
                                        </SelectItem>
                                        {categories.map((category) => (
                                            <SelectItem
                                                key={category.id}
                                                value={String(category.id)}
                                            >
                                                {category.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.category_id} />
                                <Button
                                    asChild
                                    variant="link"
                                    size="sm"
                                    className="w-fit px-0"
                                >
                                    <Link href={categoryRoutes.create().url}>
                                        Create a category
                                    </Link>
                                </Button>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="availability_status">
                                    Availability
                                </Label>
                                <Select
                                    value={form.data.availability_status}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'availability_status',
                                            value,
                                        )
                                    }
                                >
                                    <SelectTrigger id="availability_status">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="available">
                                            Available
                                        </SelectItem>
                                        <SelectItem value="limited">
                                            Limited
                                        </SelectItem>
                                        <SelectItem value="unavailable">
                                            Unavailable
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={form.errors.availability_status}
                                />
                            </div>
                            <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="price">
                                        Price (optional)
                                    </Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.data.price}
                                        onChange={(event) =>
                                            form.setData(
                                                'price',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.price} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="currency">Currency</Label>
                                    <Input
                                        id="currency"
                                        maxLength={3}
                                        value={form.data.currency}
                                        onChange={(event) =>
                                            form.setData(
                                                'currency',
                                                event.target.value.toUpperCase(),
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.currency}
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-2 rounded-md bg-sidebar-accent p-3">
                                <Checkbox
                                    id="featured"
                                    checked={form.data.featured}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'featured',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="featured"
                                    className="flex items-center gap-2 text-sm text-accent "
                                >
                                    <Star
                                        aria-hidden="true"
                                        className="size-4 text-accent "
                                    />
                                    Feature on homepage
                                </Label>
                            </div>
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                No checkout or payment is collected. Customers
                                can contact the farm to inquire.
                            </p>
                            <div className="grid gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={
                                        form.processing ||
                                        imageUploads.hasPending ||
                                        imageUploads.hasErrors
                                    }
                                    onClick={() => submit('draft')}
                                >
                                    Save draft
                                </Button>
                                <Button
                                    type="button"
                                    disabled={
                                        form.processing ||
                                        imageUploads.hasPending ||
                                        imageUploads.hasErrors
                                    }
                                    onClick={() => submit('published')}
                                >
                                    {form.processing
                                        ? 'Saving...'
                                        : 'Publish product'}
                                </Button>
                            </div>
                            <InputError message={form.errors.image_uploads} />
                        </CardContent>
                    </Card>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [{ title: 'Products', href: productRoutes.index() }],
};
