import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import MarkdownEditor from '@/components/admin/MarkdownEditor';
import SeoFields from '@/components/admin/SeoFields';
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
import blogPostRoutes from '@/routes/admin/news';
import { useImageUploads } from '@/hooks/use-image-uploads';

type ExternalLink = {
    label: string | null;
    url: string;
};

type BlogPostFormData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    status: 'draft' | 'published';
    published_at: string | null;
    is_pinned: boolean;
    author_name: string | null;
    external_links: ExternalLink[] | null;
    seo_title: string | null;
    seo_description: string | null;
    seo_keywords: string | null;
    featured_image_url: string | null;
};

type Props = {
    post: BlogPostFormData | null;
};

function makeSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export default function Form({ post }: Props) {
    const [slugEdited, setSlugEdited] = useState(Boolean(post));
    const imageUploads = useImageUploads('news-featured');
    const form = useForm({
        title: post?.title ?? '',
        slug: post?.slug ?? '',
        excerpt: post?.excerpt ?? '',
        content: post?.content ?? '',
        status: post?.status ?? 'draft',
        published_at: post?.published_at ?? '',
        is_pinned: post?.is_pinned ?? false,
        author_name: post?.author_name ?? '',
        external_links: post?.external_links ?? [],
        seo_title: post?.seo_title ?? '',
        seo_description: post?.seo_description ?? '',
        seo_keywords: post?.seo_keywords ?? '',
        featured_image_upload_id: null as string | null,
    });

    function updateExternalLink(
        index: number,
        field: keyof ExternalLink,
        value: string,
    ) {
        form.setData(
            'external_links',
            form.data.external_links.map((link, linkIndex) =>
                linkIndex === index ? { ...link, [field]: value } : link,
            ),
        );
    }

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (imageUploads.hasPending || imageUploads.hasErrors) {
            return;
        }
        if (!post && imageUploads.readyIds.length === 0) {
            form.setError(
                'featured_image_upload_id',
                'A featured image is required.',
            );

            return;
        }

        const url = post
            ? blogPostRoutes.update({ blogPost: post.id }).url
            : blogPostRoutes.store().url;

        form.transform((data) => ({
            ...data,
            featured_image_upload_id: imageUploads.readyIds[0] ?? null,
            external_links: data.external_links.filter(
                (link) => link.url.trim() !== '',
            ),
            ...(post ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true });
    }

    const selectedImage = imageUploads.items[0];
    const displayedImage =
        selectedImage?.processedUrl ??
        selectedImage?.previewUrl ??
        post?.featured_image_url;

    return (
        <>
            <Head title={post ? 'Edit news post' : 'Create news post'} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={post ? 'Edit news post' : 'Create news post'}
                        description="Drafts remain private until published."
                    />
                    <Button asChild variant="outline">
                        <Link href={blogPostRoutes.index().url}>
                            Back to News
                        </Link>
                    </Button>
                </div>

                <form
                    onSubmit={submit}
                    className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]"
                    encType="multipart/form-data"
                >
                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Article content</CardTitle>
                                <CardDescription>
                                    Use the formatting toolbar for headings,
                                    lists, quotes, links, and images.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="title">Title *</Label>
                                    <Input
                                        id="title"
                                        value={form.data.title}
                                        onChange={(event) => {
                                            const title = event.target.value;
                                            form.setData('title', title);
                                            if (!slugEdited) {
                                                form.setData(
                                                    'slug',
                                                    makeSlug(title),
                                                );
                                            }
                                        }}
                                        required
                                    />
                                    <InputError message={form.errors.title} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="slug">Slug *</Label>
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
                                    <Label htmlFor="excerpt">
                                        Short description / excerpt *
                                    </Label>
                                    <Textarea
                                        id="excerpt"
                                        rows={3}
                                        value={form.data.excerpt}
                                        onChange={(event) =>
                                            form.setData(
                                                'excerpt',
                                                event.target.value,
                                            )
                                        }
                                        required
                                    />
                                    <InputError message={form.errors.excerpt} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Content *</Label>
                                    <MarkdownEditor
                                        value={form.data.content}
                                        onChange={(content) =>
                                            form.setData('content', content)
                                        }
                                        blogPostId={post?.id ?? null}
                                        error={form.errors.content}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="author_name">
                                        Author name
                                    </Label>
                                    <Input
                                        id="author_name"
                                        value={form.data.author_name}
                                        onChange={(event) =>
                                            form.setData(
                                                'author_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.author_name}
                                    />
                                </div>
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

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>External links</CardTitle>
                                <CardDescription>
                                    Optional links to related websites.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {form.data.external_links.map((link, index) => (
                                    <div
                                        key={index}
                                        className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2"
                                    >
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`external-link-label-${index}`}
                                            >
                                                Link label
                                            </Label>
                                            <Input
                                                id={`external-link-label-${index}`}
                                                value={link.label ?? ''}
                                                onChange={(event) =>
                                                    updateExternalLink(
                                                        index,
                                                        'label',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label
                                                htmlFor={`external-link-url-${index}`}
                                            >
                                                URL
                                            </Label>
                                            <Input
                                                id={`external-link-url-${index}`}
                                                type="url"
                                                value={link.url}
                                                onChange={(event) =>
                                                    updateExternalLink(
                                                        index,
                                                        'url',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={
                                                    form.errors[
                                                        `external_links.${index}.url`
                                                    ]
                                                }
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="sm:col-span-2 sm:justify-self-start"
                                            onClick={() =>
                                                form.setData(
                                                    'external_links',
                                                    form.data.external_links.filter(
                                                        (_, linkIndex) =>
                                                            linkIndex !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            Remove link
                                        </Button>
                                    </div>
                                ))}
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="sm:justify-self-start"
                                    disabled={
                                        form.data.external_links.length >= 10
                                    }
                                    onClick={() =>
                                        form.setData('external_links', [
                                            ...form.data.external_links,
                                            { label: '', url: '' },
                                        ])
                                    }
                                >
                                    Add external link
                                </Button>
                                <InputError
                                    message={form.errors.external_links}
                                />
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Publishing</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5">
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Status *</Label>
                                    <Select
                                        value={form.data.status}
                                        onValueChange={(value) => {
                                            if (
                                                value === 'draft' ||
                                                value === 'published'
                                            ) {
                                                form.setData('status', value);
                                            }
                                        }}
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
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.status} />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="published_at">
                                        Published date
                                    </Label>
                                    <Input
                                        id="published_at"
                                        type="datetime-local"
                                        value={form.data.published_at}
                                        onChange={(event) =>
                                            form.setData(
                                                'published_at',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={form.errors.published_at}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        If left blank when publishing, the
                                        current date and time are used.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    <div className="flex items-center gap-3">
                                        <Checkbox
                                            id="is_pinned"
                                            checked={form.data.is_pinned}
                                            onCheckedChange={(checked) =>
                                                form.setData(
                                                    'is_pinned',
                                                    checked === true,
                                                )
                                            }
                                        />
                                        <Label htmlFor="is_pinned">
                                            Pin this news post
                                        </Label>
                                    </div>
                                    <InputError
                                        message={form.errors.is_pinned}
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        A maximum of three posts can be pinned.
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Featured image *</CardTitle>
                                <CardDescription>
                                    JPG, PNG, or WebP up to 15 MB. Images are
                                    optimized and stored as WebP.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-4">
                                {displayedImage && (
                                    <img
                                        src={displayedImage}
                                        alt="Featured image preview"
                                        className={`aspect-video w-full rounded-lg border object-cover ${
                                            selectedImage?.status === 'error'
                                                ? 'border-destructive ring-2 ring-destructive/30'
                                                : 'border-border'
                                        }`}
                                    />
                                )}
                                {selectedImage && (
                                    <div
                                        className={`rounded-md border px-3 py-2 text-sm ${
                                            selectedImage.status === 'error'
                                                ? 'border-destructive bg-destructive/10 text-destructive'
                                                : 'border-border'
                                        }`}
                                    >
                                        <p className="font-medium">
                                            {selectedImage.file.name} —{' '}
                                            {selectedImage.status ===
                                            'uploading'
                                                ? 'Uploading'
                                                : selectedImage.status ===
                                                    'processing'
                                                  ? 'Processing'
                                                  : selectedImage.status ===
                                                      'ready'
                                                    ? 'Ready'
                                                    : 'Upload failed'}
                                        </p>
                                        {selectedImage.error && (
                                            <p>{selectedImage.error}</p>
                                        )}
                                        {selectedImage.status === 'error' && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                className="mt-2 border-destructive text-destructive"
                                                onClick={() =>
                                                    imageUploads.retry(
                                                        selectedImage.key,
                                                    )
                                                }
                                            >
                                                Retry upload
                                            </Button>
                                        )}
                                    </div>
                                )}
                                <div className="grid gap-2">
                                    <Label htmlFor="featured_image">
                                        {post
                                            ? 'Replace featured image'
                                            : 'Upload featured image'}
                                    </Label>
                                    <Input
                                        id="featured_image"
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
                                            const file =
                                                event.currentTarget
                                                    .files?.[0] ?? null;
                                            imageUploads.replace(file);
                                            form.clearErrors(
                                                'featured_image_upload_id',
                                            );
                                            event.currentTarget.value = '';
                                        }}
                                    />
                                    <InputError
                                        message={
                                            form.errors.featured_image_upload_id
                                        }
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end xl:col-span-2">
                        <Button asChild variant="outline">
                            <Link href={blogPostRoutes.index().url}>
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
                            {form.processing
                                ? 'Saving...'
                                : form.data.status === 'published'
                                  ? 'Save and publish'
                                  : 'Save draft'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [
        { title: 'News', href: blogPostRoutes.index() },
        { title: 'Edit', href: '#' },
    ],
};
