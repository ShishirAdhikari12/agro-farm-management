import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Images } from 'lucide-react';
import Heading from '@/components/heading';
import ImageUploadStatusBadge from '@/components/ImageUploadStatusBadge';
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
import { useImageUploads } from '@/hooks/use-image-uploads';

export default function Upload() {
    const imageUploads = useImageUploads('gallery');
    const form = useForm({
        title: '',
        description: '',
        category: 'Farm landscape',
        image_upload_id: null as string | null,
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (imageUploads.hasPending || imageUploads.hasErrors) {
            return;
        }
        if (imageUploads.readyIds.length === 0) {
            form.setError('image_upload_id', 'Choose an image to upload.');

            return;
        }

        form.transform((data) => ({
            ...data,
            image_upload_id: imageUploads.readyIds[0],
        }));
        form.post(galleryRoutes.uploads.store().url, { forceFormData: true });
    }

    const selectedImage = imageUploads.items[0];
    const imagePreview =
        selectedImage?.processedUrl ?? selectedImage?.previewUrl;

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
                                Images are resized and converted to WebP in the
                                background as soon as they are selected.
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
                                <div className="relative">
                                    <img
                                        src={imagePreview}
                                        alt="Selected gallery image preview"
                                        className={`aspect-[4/3] w-full rounded-lg border object-cover ${
                                            selectedImage?.status === 'error'
                                                ? 'border-destructive ring-2 ring-destructive/30'
                                                : 'border-border'
                                        }`}
                                    />
                                    <ImageUploadStatusBadge
                                        status={selectedImage?.status}
                                        onRetry={
                                            selectedImage?.status === 'error'
                                                ? () =>
                                                      imageUploads.retry(
                                                          selectedImage.key,
                                                      )
                                                : undefined
                                        }
                                    />
                                </div>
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
                                    aria-invalid={
                                        selectedImage?.status === 'error'
                                    }
                                    className={
                                        selectedImage?.status === 'error'
                                            ? 'border-destructive focus-visible:ring-destructive/30'
                                            : undefined
                                    }
                                    onChange={(event) => {
                                        imageUploads.replace(
                                            event.currentTarget.files?.[0] ??
                                                null,
                                        );
                                        form.clearErrors('image_upload_id');
                                        event.currentTarget.value = '';
                                    }}
                                />
                                <InputError
                                    message={form.errors.image_upload_id}
                                />
                                {selectedImage && (
                                    <p
                                        className={`text-sm ${
                                            selectedImage.status === 'error'
                                                ? 'text-destructive'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        {selectedImage.file.name}
                                        {selectedImage.error
                                            ? ` — ${selectedImage.error}`
                                            : ''}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
                        <Button asChild variant="outline">
                            <Link href={galleryRoutes.index().url}>Cancel</Link>
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                imageUploads.hasPending ||
                                imageUploads.hasErrors
                            }
                        >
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
