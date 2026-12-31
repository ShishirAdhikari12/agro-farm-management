import { Head, Link } from '@inertiajs/react';
import { ImageIcon } from 'lucide-react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Image from '@/components/ui/Image';
import { Card, CardContent } from '@/components/ui/card';

type SearchResult = {
    id: number;
    title: string;
    description: string;
    thumbnail_url: string | null;
    url: string;
};

type Props = {
    q: string;
    products: Paginated<SearchResult> | null;
    livestock: Paginated<SearchResult> | null;
    news: Paginated<SearchResult> | null;
    total_results: number;
};

type ResultGroupProps = {
    title: string;
    resultType: string;
    results: Paginated<SearchResult> | null;
};

function ResultGroup({ title, resultType, results }: ResultGroupProps) {
    if (!results || results.total === 0) {
        return null;
    }

    return (
        <section className="space-y-4" aria-label={`${title} search results`}>
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold text-foreground">
                    {title}
                </h2>
                <span className="text-sm text-muted-foreground">
                    {results.total}{' '}
                    {results.total === 1 ? resultType : `${resultType}s`}
                </span>
            </div>

            <div className="grid gap-3">
                {results.data.map((result) => (
                    <Card
                        key={result.id}
                        className="overflow-hidden border-border bg-popover shadow-none"
                    >
                        <CardContent className="p-0">
                            <Link
                                href={result.url}
                                className="group flex min-h-28 items-center gap-4 p-3 transition-colors hover:bg-muted/40 sm:p-4"
                            >
                                <Image
                                    src={result.thumbnail_url ?? undefined}
                                    alt=""
                                    className="size-20 shrink-0 rounded-md bg-muted sm:size-24"
                                    imgProps={{
                                        className: 'size-full object-cover',
                                    }}
                                    fallback={
                                        <div
                                            aria-hidden="true"
                                            className="flex size-20 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground sm:size-24"
                                        >
                                            <ImageIcon className="size-7" />
                                        </div>
                                    }
                                />
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-foreground group-hover:text-primary">
                                        {result.title}
                                    </h3>
                                    <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                                        {result.description ||
                                            'View details from the farm.'}
                                    </p>
                                    <span className="mt-2 inline-block text-sm font-medium text-primary">
                                        View {resultType}
                                    </span>
                                </div>
                            </Link>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <PaginationLinks
                links={results.links}
                summary={`Showing ${results.from ?? 0}–${results.to ?? 0} of ${results.total} ${resultType}${results.total === 1 ? '' : 's'}`}
            />
        </section>
    );
}

export default function SearchPage({
    q,
    products,
    livestock,
    news,
    total_results,
}: Props) {
    const hasQuery = q.trim() !== '';

    return (
        <>
            <Head title={hasQuery ? `Search: ${q}` : 'Search'} />
            <main className="bg-background px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
                <div className="mx-auto max-w-5xl">
                    <header className="mb-8">
                        <p className="text-sm font-medium tracking-wide text-primary uppercase">
                            Search the farm
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            Search Results
                        </h1>
                        {hasQuery && (
                            <p className="mt-3 text-sm text-muted-foreground sm:text-base">
                                {total_results}{' '}
                                {total_results === 1 ? 'result' : 'results'} for{' '}
                                <span className="font-medium text-foreground">
                                    “{q}”
                                </span>
                            </p>
                        )}
                    </header>

                    {!hasQuery ? (
                        <Card className="border-border bg-popover shadow-none">
                            <CardContent className="flex min-h-48 items-center justify-center p-6 text-center">
                                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                                    Use the search bar in the navigation to find
                                    products, livestock, or farm news.
                                </p>
                            </CardContent>
                        </Card>
                    ) : total_results === 0 ? (
                        <Card className="border-border bg-popover shadow-none">
                            <CardContent className="flex min-h-48 flex-col items-center justify-center gap-2 p-6 text-center">
                                <h2 className="text-lg font-semibold text-foreground">
                                    No results found
                                </h2>
                                <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                                    Try another search term to find products,
                                    livestock, or farm news.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-10">
                            <ResultGroup
                                title="Products"
                                resultType="product"
                                results={products}
                            />
                            <ResultGroup
                                title="Livestock"
                                resultType="livestock item"
                                results={livestock}
                            />
                            <ResultGroup
                                title="Blog / News"
                                resultType="article"
                                results={news}
                            />
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
