import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    Package,
    Plus,
    Search,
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
import productRoutes from '@/routes/admin/products';

type ProductRow = {
    id: number;
    name: string;
    slug: string;
    category: string | null;
    availability_status: string;
    status: string;
    updated_at: string | null;
    thumbnail: string | null;
};

type Props = {
    products: Paginated<ProductRow>;
    categories: { id: number; name: string }[];
    canManageCatalog: boolean;
    filters: {
        search: string;
        category: string;
        status: string;
        sort: string;
        direction: string;
    };
};

export default function Index({
    products,
    categories,
    filters,
    canManageCatalog,
}: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Props['filters']>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(productRoutes.index().url, query, {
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

    function deleteProduct(id: number, name: string) {
        if (window.confirm(`Delete "${name}"?`)) {
            router.delete(productRoutes.destroy({ product: id }).url);
        }
    }

    const sortIcon = (field: string) => {
        if (filters.sort !== field) {
            return null;
        }

        return filters.direction === 'asc' ? (
            <ArrowUp aria-hidden="true" className="ml-1 inline size-3" />
        ) : (
            <ArrowDown aria-hidden="true" className="ml-1 inline size-3" />
        );
    };

    return (
        <>
            <Head title="Products" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Products"
                    description="Manage your catalog, availability and published products."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Products</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                {products.total}{' '}
                                {products.total === 1 ? 'product' : 'products'}{' '}
                                in your catalog
                            </p>
                        </div>
                        {canManageCatalog && (
                            <Button asChild>
                                <Link href={productRoutes.create().url}>
                                    <Plus aria-hidden="true" />
                                    Add product
                                </Link>
                            </Button>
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
                                    aria-label="Search products"
                                    placeholder="Search products..."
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
                                    className="w-full sm:w-48"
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
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() => sortBy('name')}
                                                className="inline-flex items-center font-medium"
                                            >
                                                Product {sortIcon('name')}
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
                                                onClick={() =>
                                                    sortBy(
                                                        'availability_status',
                                                    )
                                                }
                                                className="inline-flex items-center font-medium"
                                            >
                                                Availability{' '}
                                                {sortIcon(
                                                    'availability_status',
                                                )}
                                            </button>
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() => sortBy('status')}
                                                className="inline-flex items-center font-medium"
                                            >
                                                Status {sortIcon('status')}
                                            </button>
                                        </TableHead>
                                        <TableHead>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    sortBy('updated_at')
                                                }
                                                className="inline-flex items-center font-medium"
                                            >
                                                Updated {sortIcon('updated_at')}
                                            </button>
                                        </TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No products match these filters.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        products.data.map((product) => (
                                            <TableRow key={product.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Image
                                                            src={
                                                                product.thumbnail ??
                                                                undefined
                                                            }
                                                            alt=""
                                                            className="size-11 shrink-0 rounded-md bg-sidebar-accent"
                                                            imgProps={{
                                                                className:
                                                                    'object-cover',
                                                            }}
                                                            fallback={
                                                                <div className="flex size-11 items-center justify-center rounded-md bg-sidebar-accent">
                                                                    <Package className="size-4 text-muted-foreground" />
                                                                </div>
                                                            }
                                                        />
                                                        <div>
                                                            <Link
                                                                href={
                                                                    productRoutes.edit(
                                                                        {
                                                                            product:
                                                                                product.id,
                                                                        },
                                                                    ).url
                                                                }
                                                                className="font-medium text-foreground hover:text-primary"
                                                            >
                                                                {product.name}
                                                            </Link>
                                                            <p className="text-xs text-muted-foreground">
                                                                /{product.slug}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {product.category ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={
                                                            product.availability_status
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <StatusBadge
                                                        status={product.status}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {product.updated_at ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    {canManageCatalog && (
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Delete ${product.name}`}
                                                            onClick={() =>
                                                                deleteProduct(
                                                                    product.id,
                                                                    product.name,
                                                                )
                                                            }
                                                        >
                                                            <Trash2
                                                                aria-hidden="true"
                                                                className="size-4 text-destructive"
                                                            />
                                                        </Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <PaginationLinks
                            links={products.links}
                            summary={`Showing ${products.from ?? 0}–${products.to ?? 0} of ${products.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Products', href: productRoutes.index() }],
};
