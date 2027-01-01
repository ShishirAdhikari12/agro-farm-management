import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Beef,
    Pencil,
    Plus,
    Search,
    Tags,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import StatusBadge from '@/components/catalog/StatusBadge';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import livestockCategoryRoutes from '@/routes/admin/livestock-categories';
import livestockRoutes from '@/routes/admin/livestock';

type LivestockRow = {
    id: number;
    name: string;
    slug: string;
    breed: string | null;
    gender: string | null;
    age: string | null;
    category: string | null;
    status: string;
    updated_at: string | null;
    thumbnail: string | null;
};

type Filters = {
    search: string;
    category: string;
    status: string;
    sort: string;
    direction: string;
};

type Props = {
    livestock: Paginated<LivestockRow>;
    categories: { id: number; name: string }[];
    filters: Filters;
    canManageCatalog: boolean;
};

export default function Index({
    livestock,
    categories,
    filters,
    canManageCatalog,
}: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(livestockRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function sortBy(field: string) {
        visitFilters({
            sort: field,
            direction:
                filters.sort === field && filters.direction === 'asc'
                    ? 'desc'
                    : 'asc',
        });
    }

    function deleteLivestock(id: number, name: string) {
        if (window.confirm(`Delete "${name}"?`)) {
            router.delete(livestockRoutes.destroy({ livestock: id }).url);
        }
    }

    function sortIcon(field: string) {
        if (filters.sort !== field) {
            return null;
        }

        return filters.direction === 'asc' ? (
            <ArrowUp aria-hidden="true" className="ml-1 inline size-3" />
        ) : (
            <ArrowDown aria-hidden="true" className="ml-1 inline size-3" />
        );
    }

    return (
        <>
            <Head title="Livestock" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Livestock"
                    description="Manage livestock for your farm."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Livestock</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                {livestock.total}{' '}
                                {livestock.total === 1 ? 'record' : 'records'}{' '}
                                in your catalog
                            </p>
                        </div>
                        {canManageCatalog && (
                            <div className="flex flex-wrap gap-2">
                                <Button asChild variant="outline">
                                    <Link
                                        href={
                                            livestockCategoryRoutes.index().url
                                        }
                                    >
                                        <Tags aria-hidden="true" />
                                        Manage categories
                                    </Link>
                                </Button>
                                <Button asChild>
                                    <Link href={livestockRoutes.create().url}>
                                        <Plus aria-hidden="true" />
                                        Add livestock
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </CardHeader>

                    <div className="flex gap-5 overflow-x-auto border-b px-4 sm:px-6">
                        {[
                            { label: 'All records', value: '' },
                            { label: 'Published', value: 'published' },
                            { label: 'Drafts', value: 'draft' },
                        ].map((tab) => {
                            const isActive = filters.status === tab.value;

                            return (
                                <button
                                    key={tab.label}
                                    type="button"
                                    aria-current={isActive ? 'page' : undefined}
                                    onClick={() =>
                                        visitFilters({ status: tab.value })
                                    }
                                    className={`shrink-0 border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
                                        isActive
                                            ? 'border-primary text-primary'
                                            : 'border-transparent text-muted-foreground hover:text-foreground'
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    <CardContent className="space-y-4 px-0">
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
                                    aria-label="Search livestock"
                                    placeholder="Search livestock..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="pl-9"
                                />
                            </form>
                            <Select
                                value={filters.category || 'all'}
                                onValueChange={(value) =>
                                    visitFilters({
                                        category: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter by category"
                                    className="w-full sm:w-52"
                                >
                                    <SelectValue placeholder="All categories" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All categories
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
                            <Select
                                value={filters.status || 'all'}
                                onValueChange={(value) =>
                                    visitFilters({
                                        status: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter by status"
                                    className="w-full sm:w-40"
                                >
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All statuses
                                    </SelectItem>
                                    <SelectItem value="published">
                                        Published
                                    </SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="archived">
                                        Archived
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-20">
                                            Image
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() => sortBy('name')}
                                                className="inline-flex items-center font-medium"
                                            >
                                                Animal / breed{' '}
                                                {sortIcon('name')}
                                            </button>
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    sortBy('category')
                                                }
                                                className="inline-flex items-center font-medium"
                                            >
                                                Category {sortIcon('category')}
                                            </button>
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() => sortBy('gender')}
                                                className="inline-flex items-center font-medium"
                                            >
                                                Gender {sortIcon('gender')}
                                            </button>
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() => sortBy('age')}
                                                className="inline-flex items-center font-medium"
                                            >
                                                Age {sortIcon('age')}
                                            </button>
                                        </TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Updated</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {livestock.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No livestock records found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        livestock.data.map((animal) => (
                                            <TableRow key={animal.id}>
                                                <TableCell>
                                                    <Image
                                                        src={
                                                            animal.thumbnail ??
                                                            undefined
                                                        }
                                                        alt={animal.name}
                                                        className="size-12 rounded-md bg-sidebar-accent"
                                                        imgProps={{
                                                            className:
                                                                'object-cover',
                                                        }}
                                                        fallback={
                                                            <div className="flex size-12 items-center justify-center rounded-md bg-sidebar-accent text-muted-foreground">
                                                                <Pencil
                                                                    aria-hidden="true"
                                                                    className="size-5"
                                                                />
                                                            </div>
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Link
                                                        href={
                                                            livestockRoutes.edit(
                                                                {
                                                                    livestock:
                                                                        animal.id,
                                                                },
                                                            ).url
                                                        }
                                                        className="font-medium text-foreground hover:text-primary"
                                                    >
                                                        {animal.name}
                                                    </Link>
                                                    <p className="text-xs text-muted-foreground">
                                                        {animal.breed ??
                                                            `/${animal.slug}`}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    {animal.category ?? '—'}
                                                </TableCell>
                                                <TableCell className="capitalize">
                                                    {animal.gender ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {animal.age ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={animal.status}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {animal.updated_at ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Edit ${animal.name}`}
                                                        >
                                                            <Link
                                                                href={
                                                                    livestockRoutes.edit(
                                                                        {
                                                                            livestock:
                                                                                animal.id,
                                                                        },
                                                                    ).url
                                                                }
                                                            >
                                                                <Beef
                                                                    aria-hidden="true"
                                                                    className="size-4"
                                                                />
                                                            </Link>
                                                        </Button>
                                                        {canManageCatalog && (
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                aria-label={`Delete ${animal.name}`}
                                                                onClick={() =>
                                                                    deleteLivestock(
                                                                        animal.id,
                                                                        animal.name,
                                                                    )
                                                                }
                                                            >
                                                                <Trash2
                                                                    aria-hidden="true"
                                                                    className="size-4 text-destructive"
                                                                />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <PaginationLinks
                            links={livestock.links}
                            summary={`Showing ${livestock.from ?? 0}–${livestock.to ?? 0} of ${livestock.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Livestock', href: livestockRoutes.index() }],
};
