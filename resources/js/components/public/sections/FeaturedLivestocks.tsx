import { Link } from '@inertiajs/react';
import LivestockCard from '@/components/catalog/LivestockCard';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';
import livestockRoutes from '@/routes/livestock';

type Props = {
    featuredLivestocks: CatalogLivestock[];
};

export default function FeaturedLivestocks({ featuredLivestocks }: Props) {
    return (
        <section
            aria-labelledby="featured-livestock-heading"
            className="scroll-reveal mt-10 w-full md:mt-14"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        Life on our farm
                    </p>
                    <h2
                        id="featured-livestock-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        Featured livestock
                    </h2>
                </div>
                <Link
                    href={livestockRoutes.index().url}
                    className="text-sm font-medium text-primary transition-colors hover:text-primary/75 hover:underline"
                >
                    Meet all our livestock
                </Link>
            </div>

            {featuredLivestocks.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredLivestocks.map((animal) => (
                        <LivestockCard key={animal.id} livestock={animal} />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-border bg-popover p-8 text-center text-sm text-muted-foreground">
                    Livestock details are being prepared. Please check back
                    soon.
                </p>
            )}
        </section>
    );
}
