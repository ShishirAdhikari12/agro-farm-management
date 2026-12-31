import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Pin } from 'lucide-react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import galleryRoutes from '@/routes/admin/gallery';

type GalleryItem = {
    id: number;
    title: string;
    description: string | null;
    category: string;
    source_type: string;
    source_type_label: string;
    source_name: string;
    source_url: string | null;
    is_pinned: boolean;
    pin_order: number | null;
    display_order: number;
    image_url: string | null;
    thumbnail_url: string | null;
    large_url: string | null;
    srcset: string | null;
};

type Props = {
    item: GalleryItem;
    nextPinOrder: number;
};

export default function Edit({ item, nextPinOrder }: Props) {
    const form = useForm({
        title: item.title,
        description: item.description ?? '',
        category: item.category,
        display_order: item.display_order,
        is_pinned: item.is_pinned,
        pin_order: item.pin_order ?? nextPinOrder,
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            pin_order: data.is_pinned ? data.pin_order : null,
        }));
        form.put(galleryRoutes.update({ galleryItem: item.id }).url);
    }

    return (
        <>
            <Head title={`Edit ${item.title}`} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Edit gallery image"
                        description="Update the public title, category, order, and pin status."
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
                    className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                >
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Gallery details</CardTitle>
                            <CardDescription>
                                Image source: {item.source_type_label}
                                {item.source_type !== 'upload' &&
                                    ` → ${item.source_name}`}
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
                                    rows={5}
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
                                />
                                <InputError message={form.errors.category} />
                            </div>
                            <div className="grid gap-2 sm:max-w-xs">
                                <Label htmlFor="display_order">
                                    Display order *
                                </Label>
                                <Input
                                    id="display_order"
                                    type="number"
                                    min={0}
                                    value={form.data.display_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'display_order',
                                            Number(event.target.value),
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.display_order}
                                />
                                <p className="text-xs text-muted-foreground">
                                    Lower numbers appear earlier when images are
                                    not pinned.
                                </p>
                            </div>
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
                                    Pin this image
                                </Label>
                                <InputError message={form.errors.is_pinned} />
                            </div>
                            {form.data.is_pinned && (
                                <div className="grid gap-2 sm:max-w-xs">
                                    <Label htmlFor="pin_order">
                                        Pin position (1–3) *
                                    </Label>
                                    <Input
                                        id="pin_order"
                                        type="number"
                                        min={1}
                                        max={3}
                                        value={form.data.pin_order}
                                        onChange={(event) =>
                                            form.setData(
                                                'pin_order',
                                                Number(event.target.value),
                                            )
                                        }
                                        required
                                    />
                                    <InputError
                                        message={form.errors.pin_order}
                                    />
                                    <p className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                        <Pin
                                            aria-hidden="true"
                                            className="size-3"
                                        />
                                        At most three images can be pinned.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Preview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {item.large_url && (
                                <img
                                    src={item.large_url}
                                    srcSet={item.srcset ?? undefined}
                                    sizes="(max-width: 1024px) 100vw, 320px"
                                    alt={item.title}
                                    className="aspect-[4/3] w-full rounded-lg border border-border object-cover"
                                />
                            )}
                            {item.source_url && (
                                <a
                                    href={item.source_url}
                                    className="mt-3 block text-sm text-primary underline underline-offset-2"
                                >
                                    View {item.source_name}
                                </a>
                            )}
                        </CardContent>
                    </Card>
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end lg:col-span-2">
                        <Button asChild variant="outline">
                            <Link href={galleryRoutes.index().url}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Saving...' : 'Save changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        { title: 'Gallery', href: galleryRoutes.index() },
        { title: 'Edit image', href: '#' },
    ],
};
