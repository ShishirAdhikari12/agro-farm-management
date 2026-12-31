import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, ImagePlus, Search } from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import galleryRoutes from '@/routes/admin/gallery';

type SourceType = 'product' | 'livestock' | 'blog';

type SourceImage = {
    media_id: number;
    source_type: SourceType;
    source_id: number;
    title: string;
    description: string | null;
    category: string;
    source_label: string;
    image_url: string;
    thumbnail_url: string;
    large_url: string;
    srcset: string | null;
    selected: boolean;
};

type Filters = {
    source_type: SourceType;
    search: string;
};

type Props = {
    sources: Paginated<SourceImage>;
    selectedCount: number;
    filters: Filters;
};

const sourceTypes: { value: SourceType; label: string }[] = [
    { value: 'product', label: 'Products' },
    { value: 'livestock', label: 'Livestock' },
    { value: 'blog', label: 'News' },
];

export default function Sources({ sources, selectedCount, filters }: Props) {
    const [search, setSearch] = useState(filters.search);
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const form = useForm({
        source_type: filters.source_type,
        media_ids: [] as number[],
    });

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        setSelectedIds([]);
        form.setData('source_type', values.source_type);
        form.setData('media_ids', []);
        router.get(galleryRoutes.sources.index().url, values, {
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function toggleSource(mediaId: number, checked: boolean) {
        const nextIds = checked
            ? [...selectedIds, mediaId]
            : selectedIds.filter((id) => id !== mediaId);
        setSelectedIds(nextIds);
        form.setData('media_ids', nextIds);
    }

    function submitSelection(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(galleryRoutes.sources.store().url);
    }

    return (
        <>
            <Head title="Add content images" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Add content images"
                        description="Select existing media without copying its files."
                    />
                    <Button asChild variant="outline">
                        <Link href={galleryRoutes.index().url}>
                            <ArrowLeft aria-hidden="true" />
                            Back to gallery
                        </Link>
                    </Button>
                </div>
                <Card className="border-border bg-popover shadow-none">
                    <CardHeader>
                        <CardTitle>Choose a content source</CardTitle>
                        <p className="text-sm text-muted-foreground">
                            {selectedCount} image(s) from this source are
                            currently in the gallery.
                        </p>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <div
                            className="flex flex-wrap gap-2"
                            aria-label="Image source type"
                        >
                            {sourceTypes.map((source) => (
                                <Button
                                    key={source.value}
                                    type="button"
                                    variant={
                                        filters.source_type === source.value
                                            ? 'default'
                                            : 'outline'
                                    }
                                    onClick={() =>
                                        visitFilters({
                                            source_type: source.value,
                                            search: '',
                                        })
                                    }
                                >
                                    {source.label}
                                </Button>
                            ))}
                        </div>

                        <form
                            onSubmit={submitSearch}
                            className="flex flex-col gap-3 sm:flex-row"
                        >
                            <div className="relative min-w-0 flex-1">
                                <Search
                                    aria-hidden="true"
                                    className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    aria-label="Search source images"
                                    placeholder={`Search ${filters.source_type === 'blog' ? 'news' : filters.source_type}...`}
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                            <Button type="submit" variant="outline">
                                Search
                            </Button>
                        </form>

                        <form onSubmit={submitSelection} className="space-y-4">
                            {sources.data.length > 0 ? (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                                    {sources.data.map((source) => {
                                        const checked =
                                            source.selected ||
                                            selectedIds.includes(
                                                source.media_id,
                                            );

                                        return (
                                            <label
                                                key={source.media_id}
                                                className={`overflow-hidden rounded-xl border bg-background ${
                                                    checked
                                                        ? 'border-primary'
                                                        : 'border-border'
                                                }`}
                                            >
                                                <div className="relative aspect-[4/3] bg-muted">
                                                    <img
                                                        src={
                                                            source.thumbnail_url
                                                        }
                                                        srcSet={
                                                            source.srcset ??
                                                            undefined
                                                        }
                                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                        alt={source.title}
                                                        loading="lazy"
                                                        className="size-full object-cover"
                                                    />
                                                    <span className="absolute top-3 left-3 rounded-md bg-background/90 p-1.5">
                                                        <Checkbox
                                                            checked={checked}
                                                            disabled={
                                                                source.selected
                                                            }
                                                            onCheckedChange={(
                                                                value,
                                                            ) =>
                                                                toggleSource(
                                                                    source.media_id,
                                                                    value ===
                                                                        true,
                                                                )
                                                            }
                                                            aria-label={`${source.selected ? 'Already in gallery' : 'Select'} ${source.title}`}
                                                        />
                                                    </span>
                                                </div>
                                                <div className="space-y-1 p-3">
                                                    <p className="line-clamp-1 text-sm font-medium">
                                                        {source.source_label}
                                                    </p>
                                                    <p className="line-clamp-1 text-xs text-muted-foreground">
                                                        {source.title}
                                                    </p>
                                                    {source.selected && (
                                                        <p className="text-xs font-medium text-primary">
                                                            Already in gallery
                                                        </p>
                                                    )}
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                                    No published source images found. Add images
                                    to published content first.
                                </p>
                            )}
                            <InputError message={form.errors.media_ids} />
                            <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-muted-foreground">
                                    {selectedIds.length} selected on this page.
                                </p>
                                <Button
                                    type="submit"
                                    disabled={
                                        form.processing ||
                                        selectedIds.length === 0
                                    }
                                >
                                    <ImagePlus aria-hidden="true" />
                                    {form.processing
                                        ? 'Adding...'
                                        : `Add ${selectedIds.length || ''} selected image${selectedIds.length === 1 ? '' : 's'}`}
                                </Button>
                            </div>
                        </form>

                        <PaginationLinks
                            links={sources.links}
                            summary={
                                sources.total === 0
                                    ? 'No source images'
                                    : `Showing ${sources.from}–${sources.to} of ${sources.total} images`
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Sources.layout = {
    breadcrumbs: [
        { title: 'Gallery', href: galleryRoutes.index() },
        { title: 'Add content images', href: galleryRoutes.sources.index() },
    ],
};
