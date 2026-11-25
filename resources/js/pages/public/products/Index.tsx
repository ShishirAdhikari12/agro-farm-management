import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import ProductCard from '@/components/catalog/ProductCard';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { CatalogProduct, Paginated } from '@/components/catalog/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { home } from '@/routes';
import productRoutes from '@/routes/products';

type Props = {
    products: Paginated<CatalogProduct>;
    categories: { id: number; name: string; slug: string }[];
    filters: { search: string; category: string };
};

export default function Index({ products, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function applyFilters(category = filters.category, nextSearch = search) {
        const query = Object.fromEntries(
            Object.entries({ search: nextSearch, category }).filter(
                ([, value]) => value !== '',
            ),
        );

        router.get(productRoutes.index().url, query, {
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
            <Head title="Products" />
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
                            Products
                        </span>
                    </nav>

                    <header className="mb-8">
                        <p className="text-sm font-medium tracking-wide text-primary uppercase">
                            From our farm
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            Good food, thoughtfully grown.
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Explore seasonal produce and farm-made goods, grown
                            and prepared with care.
                        </p>
                    </header>

                    <section
                        aria-label="Search and filter products"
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
                                    aria-label="Search products"
                                    placeholder="Search products..."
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
                            aria-label="Product categories"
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
                                All products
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
                            {selectedCategory?.name ?? 'All products'}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {products.total}{' '}
                            {products.total === 1 ? 'product' : 'products'}
                        </p>
                    </div>

                    {products.data.length > 0 ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {products.data.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    ) : (
                        <Card className="border-border bg-popover shadow-none">
                            <CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                                <h2 className="text-lg font-semibold">
                                    No products found
                                </h2>
                                <p className="max-w-md text-sm text-muted-foreground">
                                    Try another search or category to discover
                                    what is available from the farm.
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

                    {products.links.length > 3 && (
                        <div className="mt-8 rounded-md border border-border bg-popover">
                            <PaginationLinks
                                links={products.links}
                                summary={`Showing ${products.from ?? 0}–${products.to ?? 0} of ${products.total}`}
                            />
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
