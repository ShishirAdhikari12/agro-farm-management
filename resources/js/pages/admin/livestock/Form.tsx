import { Head, Link, router, useForm } from '@inertiajs/react';
import { Beef, ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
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
    images: ExistingImage[];
};

type Props = {
    livestock: LivestockFormData | null;
    categories: { id: number; name: string }[];
};

export default function Form({ livestock, categories }: Props) {
    const [slugEdited, setSlugEdited] = useState(Boolean(livestock));
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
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
        images: [] as File[],
        image_order: (livestock?.images ?? []).map(
            (image) => `existing:${image.id}`,
        ),
    });

    useEffect(() => {
        const previews = form.data.images.map((file) =>
            URL.createObjectURL(file),
        );
        setImagePreviews(previews);

        return () =>
            previews.forEach((preview) => URL.revokeObjectURL(preview));
    }, [form.data.images]);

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
                const index = Number(identifier);
                const preview = imagePreviews[index];

                return preview
                    ? [
                          {
                              token,
                              src: preview,
                              alt: `New livestock image ${index + 1}`,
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
        const url = livestock
            ? livestockRoutes.update({ livestock: livestock.id }).url
            : livestockRoutes.store().url;

        form.transform((data) => ({
            ...data,
            status: data.status,
            ...(livestock ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true });
    }

    function removeImage(imageId: number) {
        if (livestock && window.confirm('Delete this livestock image?')) {
            router.delete(
                livestockImageRoutes.destroy({
                    livestock: livestock.id,
                    image: imageId,
                }).url,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        form.setData(
                            'image_order',
                            form.data.image_order.filter(
                                (token) => token !== `existing:${imageId}`,
                            ),
                        );
                    },
                },
            );
        }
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
                                    Images are optimized to medium and thumbnail
                                    sizes when uploaded.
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
                                />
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
                                        const firstUploadIndex =
                                            form.data.images.length;

                                        form.setData({
                                            ...form.data,
                                            images: [
                                                ...form.data.images,
                                                ...selectedFiles,
                                            ],
                                            image_order: [
                                                ...form.data.image_order,
                                                ...selectedFiles.map(
                                                    (_, index) =>
                                                        `upload:${firstUploadIndex + index}`,
                                                ),
                                            ],
                                        });
                                        event.currentTarget.value = '';
                                    }}
                                />
                                <InputError message={form.errors.images} />
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Search engine preview</CardTitle>
                                <CardDescription>
                                    Optional title and description for search
                                    results.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="seo_title">SEO title</Label>
                                    <Input
                                        id="seo_title"
                                        value={form.data.seo_title}
                                        onChange={(event) =>
                                            form.setData(
                                                'seo_title',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.seo_title}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="seo_description">
                                        SEO description
                                    </Label>
                                    <Textarea
                                        id="seo_description"
                                        value={form.data.seo_description}
                                        onChange={(event) =>
                                            form.setData(
                                                'seo_description',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.seo_description}
                                    />
                                </div>
                            </CardContent>
                        </Card>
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
                        <Button type="submit" disabled={form.processing}>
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
