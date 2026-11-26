import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import livestockCategoryRoutes from '@/routes/admin/livestock-categories';

type CategoryRow = {
    id: number;
    name: string;
    slug: string;
    parent: string | null;
    livestock_count: number;
    updated_at: string | null;
};

type Props = {
    categories: Paginated<CategoryRow>;
    filters: { search: string };
};

export default function Index({ categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            livestockCategoryRoutes.index().url,
            { search },
            { preserveState: true, replace: true },
        );
    }

    function deleteCategory(id: number, name: string) {
        if (
            window.confirm(
                `Delete "${name}"? Livestock in this category will become uncategorized.`,
            )
        ) {
            router.delete(
                livestockCategoryRoutes.destroy({ livestock_category: id }).url,
            );
        }
    }

    return (
        <>
            <Head title="Livestock categories" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Livestock categories"
                    description="Organize the animals in your farm catalog."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Categories</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                {categories.total}{' '}
                                {categories.total === 1
                                    ? 'category'
                                    : 'categories'}{' '}
                                in your catalog
                            </p>
                        </div>
                        <Button asChild>
                            <Link href={livestockCategoryRoutes.create().url}>
                                <Plus aria-hidden="true" />
                                Add category
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4 px-0">
                        <form onSubmit={submitSearch} className="px-4 sm:px-6">
                            <div className="relative max-w-md">
                                <Search
                                    aria-hidden="true"
                                    className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    aria-label="Search livestock categories"
                                    placeholder="Search categories..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                        </form>

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Parent category</TableHead>
                                        <TableHead>Livestock</TableHead>
                                        <TableHead>Updated</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {categories.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No categories found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        categories.data.map((category) => (
                                            <TableRow key={category.id}>
                                                <TableCell>
                                                    <Link
                                                        href={
                                                            livestockCategoryRoutes.edit(
                                                                {
                                                                    livestock_category:
                                                                        category.id,
                                                                },
                                                            ).url
                                                        }
                                                        className="font-medium text-foreground hover:text-primary"
                                                    >
                                                        {category.name}
                                                    </Link>
                                                    <p className="text-xs text-muted-foreground">
                                                        /{category.slug}
                                                    </p>
                                                </TableCell>
                                                <TableCell>
                                                    {category.parent ?? '—'}
                                                </TableCell>
                                                <TableCell>
                                                    {category.livestock_count}
                                                </TableCell>
                                                <TableCell>
                                                    {category.updated_at ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Edit ${category.name}`}
                                                        >
                                                            <Link
                                                                href={
                                                                    livestockCategoryRoutes.edit(
                                                                        {
                                                                            livestock_category:
                                                                                category.id,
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
                                                            aria-label={`Delete ${category.name}`}
                                                            onClick={() =>
                                                                deleteCategory(
                                                                    category.id,
                                                                    category.name,
                                                                )
                                                            }
                                                        >
                                                            <Trash2
                                                                aria-hidden="true"
                                                                className="size-4 text-destructive"
                                                            />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <PaginationLinks
                            links={categories.links}
                            summary={`Showing ${categories.from ?? 0}–${categories.to ?? 0} of ${categories.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Livestock categories',
            href: livestockCategoryRoutes.index(),
        },
    ],
};
