import { Head, Link, router, useForm } from '@inertiajs/react';
import { Beef, ImagePlus, Trash2 } from 'lucide-react';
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
import livestockCategoryRoutes from '@/routes/admin/livestock-categories';
import livestockImageRoutes from '@/routes/admin/livestock/images';
import livestockRoutes from '@/routes/admin/livestock';
import { useImageUploads } from '@/hooks/use-image-uploads';

type ExistingImage = {
    id: number;
    src: string | null;
    thumbnail: string | null;
    alt_text: string | null;
};

type LivestockFormData = {
    id: number;
    livestock_category_id: number | null;
    name: string;
    slug: string;
    breed: string | null;
    gender: string | null;
    age: string | null;
    health_status: string | null;
    description: string | null;
    featured: boolean;
    status: string;
    seo_title: string | null;
    seo_description: string | null;
    seo_keywords: string | null;
    images: ExistingImage[];
};

type Props = {
    livestock: LivestockFormData | null;
    categories: { id: number; name: string }[];
    seoOnly?: boolean;
};

export default function Form({
    livestock,
    categories,
    seoOnly = false,
}: Props) {
    const [slugEdited, setSlugEdited] = useState(Boolean(livestock));
    const [deletingAllImages, setDeletingAllImages] = useState(false);
    const imageUploads = useImageUploads('livestock', livestock?.id);
    const form = useForm({
        name: livestock?.name ?? '',
        slug: livestock?.slug ?? '',
        livestock_category_id: livestock?.livestock_category_id
            ? String(livestock.livestock_category_id)
            : '',
        breed: livestock?.breed ?? '',
        gender: livestock?.gender ?? '',
        age: livestock?.age ?? '',
        health_status: livestock?.health_status ?? '',
        description: livestock?.description ?? '',
        featured: livestock?.featured ?? false,
        status: livestock?.status ?? 'draft',
        seo_title: livestock?.seo_title ?? '',
        seo_description: livestock?.seo_description ?? '',
        seo_keywords: livestock?.seo_keywords ?? '',
        image_uploads: [] as string[],
        image_order: (livestock?.images ?? []).map(
            (image) => `existing:${image.id}`,
        ),
    });

    const imageGalleryItems: SortableImageItem[] =
        form.data.image_order.flatMap<SortableImageItem>((token) => {
            const [type, identifier] = token.split(':');

            if (type === 'existing' && livestock) {
                const image = livestock.images.find(
                    (candidate) => candidate.id === Number(identifier),
                );

                return image
                    ? [
                          {
                              token,
                              existingId: image.id,
                              src: image.thumbnail ?? image.src,
                              alt: image.alt_text ?? livestock.name,
                              fallback: (
                                  <div className="flex size-20 items-center justify-center rounded-md bg-sidebar-accent text-muted-foreground">
                                      <Beef
                                          aria-hidden="true"
                                          className="size-6"
                                      />
                                  </div>
                              ),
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
                              fallback: (
                                  <div className="flex size-20 items-center justify-center rounded-md bg-sidebar-accent text-muted-foreground">
                                      <Beef
                                          aria-hidden="true"
                                          className="size-6"
                                      />
                                  </div>
                              ),
                          },
                      ]
                    : [];
            }

            return [];
        });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (imageUploads.hasPending || imageUploads.hasErrors) {
            return;
        }

        const url = livestock
            ? livestockRoutes.update({ livestock: livestock.id }).url
            : livestockRoutes.store().url;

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
            status: data.status,
            ...(livestock ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true });
    }

    function removeImage(imageId: number) {
        if (livestock && window.confirm('Delete this livestock image?')) {
            const attachedUploadKeys = imageUploads.items
                .filter((item) => item.attachedImageId === imageId)
                .map((item) => `upload:${item.key}`);

            router.delete(
                livestockImageRoutes.destroy({
                    livestock: livestock.id,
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
            !livestock ||
            !window.confirm(
                'Delete all livestock images and cancel any uploads still processing? This cannot be undone.',
            )
        ) {
            return;
        }

        router.delete(
            livestockImageRoutes.destroyAll({
                livestock: livestock.id,
            }).url,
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

    if (seoOnly && livestock) {
        return (
            <>
                <Head title={`Edit SEO for ${livestock.name}`} />
                <div className="flex flex-col gap-6 p-4 sm:p-6">
                    <Heading
                        title={`SEO: ${livestock.name}`}
                        description="Update search and social metadata for this livestock record."
                    />
                    <form onSubmit={submit} className="grid gap-6 xl:max-w-3xl">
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
                                <Link href={livestockRoutes.index().url}>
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
            <Head title={livestock ? 'Edit livestock' : 'Add livestock'} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title={livestock ? 'Edit livestock' : 'Add livestock'}
                    description="Add an animal to your farm catalog."
                />

                <form
                    onSubmit={submit}
                    className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
                >
                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Animal information</CardTitle>
                                <CardDescription>
                                    Add the details visitors need to know about
                                    this animal.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-5 sm:grid-cols-2">
                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="name">Animal name *</Label>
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
                                <div className="grid gap-2 sm:col-span-2">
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
                                    <Label htmlFor="breed">Breed</Label>
                                    <Input
                                        id="breed"
                                        value={form.data.breed}
                                        onChange={(event) =>
                                            form.setData(
                                                'breed',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.breed} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="livestock_category_id">
                                        Category
                                    </Label>
                                    <Select
                                        value={
                                            form.data.livestock_category_id ||
                                            'none'
                                        }
                                        onValueChange={(value) =>
                                            form.setData(
                                                'livestock_category_id',
                                                value === 'none' ? '' : value,
                                            )
                                        }
                                    >
                                        <SelectTrigger id="livestock_category_id">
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
                                    <InputError
                                        message={
                                            form.errors.livestock_category_id
                                        }
                                    />
                                    <Button
                                        asChild
                                        variant="link"
                                        size="sm"
                                        className="w-fit px-0"
                                    >
                                        <Link
                                            href={
                                                livestockCategoryRoutes.create()
                                                    .url
                                            }
                                        >
                                            Create a category
                                        </Link>
                                    </Button>
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="gender">Gender</Label>
                                    <Select
                                        value={
                                            form.data.gender || 'not-specified'
                                        }
                                        onValueChange={(value) =>
                                            form.setData(
                                                'gender',
                                                value === 'not-specified'
                                                    ? ''
                                                    : value,
                                            )
                                        }
                                    >
                                        <SelectTrigger id="gender">
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="not-specified">
                                                Not specified
                                            </SelectItem>
                                            <SelectItem value="female">
                                                Female
                                            </SelectItem>
                                            <SelectItem value="male">
                                                Male
                                            </SelectItem>
                                            <SelectItem value="other">
                                                Other
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.gender} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="age">Age</Label>
                                    <Input
                                        id="age"
                                        placeholder="e.g. 18 months"
                                        value={form.data.age}
                                        onChange={(event) =>
                                            form.setData(
                                                'age',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError message={form.errors.age} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="health_status">
                                        Health status
                                    </Label>
                                    <Input
                                        id="health_status"
                                        value={form.data.health_status}
                                        onChange={(event) =>
                                            form.setData(
                                                'health_status',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.health_status}
                                    />
                                </div>
                                <div className="grid gap-2 sm:col-span-2">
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
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Animal photos</CardTitle>
                                <CardDescription>
                                    Images are optimized in the background as
                                    soon as they are selected.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-xs text-muted-foreground">
                                    Drag images to reorder; the first image is
                                    the primary thumbnail.
                                </p>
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
                                    preventPendingRemove={Boolean(livestock)}
                                    onRetry={(token) =>
                                        imageUploads.retry(
                                            token.slice('upload:'.length),
                                        )
                                    }
                                />
                                <div className="flex flex-wrap items-center gap-3">
                                    {livestock && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            disabled={
                                                deletingAllImages ||
                                                imageGalleryItems.length === 0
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
                                        Uploading and processing each selected
                                        image...
                                    </p>
                                )}
                                <InputError
                                    message={form.errors.image_uploads}
                                />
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
                                Choose how this animal appears in your public
                                catalog.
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
                            <div className="flex items-center gap-3">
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
                                <Label htmlFor="featured">
                                    Feature this animal
                                </Label>
                                <InputError message={form.errors.featured} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end xl:col-start-1">
                        <Button asChild variant="outline">
                            <Link href={livestockRoutes.index().url}>
                                Cancel
                            </Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                imageUploads.hasPending ||
                                imageUploads.hasErrors
                            }
                        >
                            {form.processing ? 'Saving...' : 'Save livestock'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [{ title: 'Livestock', href: livestockRoutes.index() }],
};
