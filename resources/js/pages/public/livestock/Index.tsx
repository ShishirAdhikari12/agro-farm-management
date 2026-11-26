import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import LivestockCard from '@/components/catalog/LivestockCard';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';
import type { Paginated } from '@/components/catalog/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { home } from '@/routes';
import livestockRoutes from '@/routes/livestock';

type Props = {
    livestock: Paginated<CatalogLivestock>;
    categories: { id: number; name: string; slug: string }[];
    filters: { search: string; category: string };
};

export default function Index({ livestock, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function applyFilters(category = filters.category, nextSearch = search) {
        const query = Object.fromEntries(
            Object.entries({ search: nextSearch, category }).filter(
                ([, value]) => value !== '',
            ),
        );

        router.get(livestockRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        applyFilters();
    }

    const selectedCategory = categories.find(
        (category) => category.slug === filters.category,
    );

    return (
        <>
            <Head title="Livestock" />
            <div className="bg-background px-4 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10">
                <div className="mx-auto max-w-7xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={home()} className="hover:text-foreground">
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-foreground">
                            Livestock
                        </span>
                    </nav>

                    <header className="mb-8">
                        <p className="text-sm font-medium tracking-wide text-primary uppercase">
                            Life on our farm
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            Meet our livestock.
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Get to know the animals that make our farm special,
                            cared for with patience and respect.
                        </p>
                    </header>

                    <section
                        aria-label="Search and filter livestock"
                        className="mb-8 space-y-4"
                    >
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
                                    aria-label="Search livestock"
                                    placeholder="Search livestock..."
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    className="h-11 bg-popover pl-9"
                                />
                            </div>
                            <Button type="submit" className="h-11">
                                Search
                            </Button>
                        </form>

                        <div
                            className="flex flex-wrap gap-2"
                            aria-label="Livestock categories"
                        >
                            <Button
                                type="button"
                                variant={
                                    filters.category === ''
                                        ? 'default'
                                        : 'outline'
                                }
                                size="sm"
                                onClick={() => applyFilters('')}
                            >
                                All livestock
                            </Button>
                            {categories.map((category) => (
                                <Button
                                    key={category.id}
                                    type="button"
                                    variant={
                                        filters.category === category.slug
                                            ? 'default'
                                            : 'outline'
                                    }
                                    size="sm"
                                    onClick={() => applyFilters(category.slug)}
                                >
                                    {category.name}
                                </Button>
                            ))}
                        </div>
                    </section>

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-lg font-semibold text-foreground">
                            {selectedCategory?.name ?? 'All livestock'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {livestock.total}{' '}
                            {livestock.total === 1 ? 'animal' : 'animals'}
                        </p>
                    </div>

                    {livestock.data.length > 0 ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {livestock.data.map((animal) => (
                                <LivestockCard
                                    key={animal.id}
                                    livestock={animal}
                                />
                            ))}
                        </div>
                    ) : (
                        <Card className="border-border bg-popover shadow-none">
                            <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                                <h2 className="text-lg font-semibold">
                                    No livestock found
                                </h2>
                                <p className="max-w-md text-sm text-muted-foreground">
                                    Try another search or category to meet more
                                    of the animals on our farm.
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setSearch('');
                                        applyFilters('', '');
                                    }}
                                >
                                    Clear filters
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {livestock.links.length > 3 && (
                        <div className="mt-8 rounded-md border border-border bg-popover">
                            <PaginationLinks
                                links={livestock.links}
                                summary={`Showing ${livestock.from ?? 0}–${livestock.to ?? 0} of ${livestock.total}`}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
