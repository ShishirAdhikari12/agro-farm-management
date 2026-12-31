import { Head, Link, router } from '@inertiajs/react';
import { Images, Pencil, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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

type Filters = {
    search: string;
    source_type: string;
};

type Props = {
    items: Paginated<GalleryItem>;
    filters: Filters;
};

const sourceTypes = [
    { value: 'all', label: 'All sources' },
    { value: 'product', label: 'Products' },
    { value: 'livestock', label: 'Livestock' },
    { value: 'blog', label: 'News' },
    { value: 'upload', label: 'Admin uploads' },
];

export default function Index({ items, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(galleryRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function removeItem(item: GalleryItem) {
        if (window.confirm(`Remove "${item.title}" from the public gallery?`)) {
            router.delete(galleryRoutes.destroy({ galleryItem: item.id }).url);
        }
    }

    return (
        <>
            <Head title="Gallery" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Gallery"
                    description="Choose images from your content, add standalone uploads, and control public order."
                />
                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Public gallery images</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Pinned images appear first. Edit an image to
                                change its display order or pin position.
                            </p>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button asChild variant="outline">
                                <Link href={galleryRoutes.sources.index().url}>
                                    <Plus aria-hidden="true" />
                                    Add content images
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link href={galleryRoutes.uploads.create().url}>
                                    <Images aria-hidden="true" />
                                    Upload image
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-5 px-0">
                        <div className="flex flex-col gap-3 px-4 sm:flex-row sm:px-6">
                            <form
                                onSubmit={submitSearch}
                                className="relative min-w-0 flex-1"
                            >
                                <Search
                                    aria-hidden="true"
                                    className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    aria-label="Search gallery images"
                                    placeholder="Search title, description, or category..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="pl-9"
                                />
                            </form>
                            <Select
                                value={filters.source_type || 'all'}
                                onValueChange={(value) =>
                                    visitFilters({
                                        source_type:
                                            value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter gallery by source"
                                    className="w-full sm:w-48"
                                >
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {sourceTypes.map((source) => (
                                        <SelectItem
                                            key={source.value}
                                            value={source.value}
                                        >
                                            {source.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {items.data.length > 0 ? (
                            <div className="grid gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 2xl:grid-cols-4">
                                {items.data.map((item) => (
                                    <article
                                        key={item.id}
                                        className="overflow-hidden rounded-xl border border-border bg-background"
                                    >
                                        <Image
                                            src={
                                                item.thumbnail_url ?? undefined
                                            }
                                            alt={item.title}
                                            className="aspect-[4/3] w-full bg-muted"
                                            imgProps={{
                                                srcSet:
                                                    item.srcset ?? undefined,
                                                sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
                                                className:
                                                    'size-full object-cover',
                                            }}
                                            fallback={
                                                <div className="flex aspect-[4/3] w-full items-center justify-center bg-muted">
                                                    <Images
                                                        aria-hidden="true"
                                                        className="size-8 text-muted-foreground"
                                                    />
                                                </div>
                                            }
                                        />
                                        <div className="space-y-3 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <h2 className="line-clamp-2 font-semibold">
                                                        {item.title}
                                                    </h2>
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {item.source_type_label}
                                                        {item.source_type !==
                                                            'upload' && ' → '}
                                                        {item.source_type !==
                                                            'upload' &&
                                                        item.source_url ? (
                                                            <Link
                                                                href={
                                                                    item.source_url
                                                                }
                                                                className="text-primary underline underline-offset-2"
                                                            >
                                                                {
                                                                    item.source_name
                                                                }
                                                            </Link>
                                                        ) : item.source_type !==
                                                          'upload' ? (
                                                            item.source_name
                                                        ) : null}
                                                    </p>
                                                </div>
                                                {item.is_pinned && (
                                                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                                                        <Pin
                                                            aria-hidden="true"
                                                            className="size-3"
                                                        />
                                                        {item.pin_order}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="truncate text-xs text-muted-foreground">
                                                    {item.category} · Order{' '}
                                                    {item.display_order}
                                                </span>
                                                <div className="flex shrink-0 gap-1">
                                                    <Button
                                                        asChild
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={`Edit ${item.title}`}
                                                    >
                                                        <Link
                                                            href={
                                                                galleryRoutes.edit(
                                                                    {
                                                                        galleryItem:
                                                                            item.id,
                                                                    },
                                                                ).url
                                                            }
                                                        >
                                                            <Pencil
                                                                aria-hidden="true"
                                                                className="size-4"
                                                            />
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        aria-label={`Remove ${item.title} from gallery`}
                                                        onClick={() =>
                                                            removeItem(item)
                                                        }
                                                    >
                                                        <Trash2
                                                            aria-hidden="true"
                                                            className="size-4 text-destructive"
                                                        />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <p className="mx-4 rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground sm:mx-6">
                                No images are in the gallery yet. Add selected
                                content images or upload a standalone image.
                            </p>
                        )}

                        <PaginationLinks
                            links={items.links}
                            summary={
                                items.total === 0
                                    ? 'No gallery images'
                                    : `Showing ${items.from}–${items.to} of ${items.total} images`
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Gallery', href: galleryRoutes.index() }],
};
