import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Images } from 'lucide-react';
import { useEffect, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import galleryRoutes from '@/routes/admin/gallery';

export default function Upload() {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const form = useForm({
        title: '',
        description: '',
        category: 'Farm landscape',
        image: null as File | null,
    });

    useEffect(() => {
        if (!form.data.image) {
            setImagePreview(null);

            return;
        }

        const preview = URL.createObjectURL(form.data.image);
        setImagePreview(preview);

        return () => URL.revokeObjectURL(preview);
    }, [form.data.image]);

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(galleryRoutes.uploads.store().url, { forceFormData: true });
    }

    return (
        <>
            <Head title="Upload gallery image" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Upload gallery image"
                        description="Add an image that is not attached to a product, livestock item, or news post."
                    />
                    <Button asChild variant="outline">
                        <Link href={galleryRoutes.index().url}>
                            <ArrowLeft aria-hidden="true" />
                            Back to gallery
                        </Link>
                    </Button>
                </div>
                <form
                    onSubmit={submit}
                    className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                    encType="multipart/form-data"
                >
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Image details</CardTitle>
                            <CardDescription>
                                The uploaded image is resized, converted to
                                WebP, and stored without keeping the original.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="title">Title *</Label>
                                <Input
                                    id="title"
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={255}
                                    required
                                />
                                <InputError message={form.errors.title} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    rows={4}
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={3000}
                                />
                                <InputError message={form.errors.description} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="category">Category *</Label>
                                <Input
                                    id="category"
                                    value={form.data.category}
                                    onChange={(event) =>
                                        form.setData(
                                            'category',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={100}
                                    required
                                    list="gallery-categories"
                                />
                                <datalist id="gallery-categories">
                                    <option value="Farm landscape" />
                                    <option value="Equipment" />
                                    <option value="Events" />
                                    <option value="Staff" />
                                    <option value="Infrastructure" />
                                    <option value="Other" />
                                </datalist>
                                <InputError message={form.errors.category} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Image *</CardTitle>
                            <CardDescription>
                                JPG, PNG, or WebP up to 15 MB.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {imagePreview ? (
                                <img
                                    src={imagePreview}
                                    alt="Selected gallery image preview"
                                    className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
                                />
                            ) : (
                                <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed border-border bg-muted">
                                    <Images
                                        aria-hidden="true"
                                        className="size-10 text-muted-foreground"
                                    />
                                </div>
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="image">Choose an image *</Label>
                                <Input
                                    id="image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    required
                                    onChange={(event) =>
                                        form.setData(
                                            'image',
                                            event.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <InputError message={form.errors.image} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
                        <Button asChild variant="outline">
                            <Link href={galleryRoutes.index().url}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? 'Uploading...'
                                : 'Add to gallery'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Upload.layout = {
    breadcrumbs: [
        { title: 'Gallery', href: galleryRoutes.index() },
        { title: 'Upload image', href: galleryRoutes.uploads.create() },
    ],
};
