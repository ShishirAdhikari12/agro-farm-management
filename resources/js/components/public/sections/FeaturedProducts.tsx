import { Link } from '@inertiajs/react';
import ProductCard from '@/components/catalog/ProductCard';
import type { CatalogProduct } from '@/components/catalog/types';
import productRoutes from '@/routes/products';

type Props = {
    featuredProducts: CatalogProduct[];
};

export default function FeaturedProducts({ featuredProducts }: Props) {
    return (
        <section
            aria-labelledby="featured-products-heading"
            className="scroll-reveal mt-10 w-full md:mt-14"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        From our farm
                    </p>
                    <h2
                        id="featured-products-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        Featured products
                    </h2>
                </div>
                <Link
                    href={productRoutes.index().url}
                    className="text-sm font-medium text-primary transition-colors hover:text-primary/75 hover:underline"
                >
                    Explore all products
                </Link>
            </div>

            {featuredProducts.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {featuredProducts.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-border bg-popover p-8 text-center text-sm text-muted-foreground">
                    Featured products are being prepared. Please check back
                    soon.
                </p>
            )}
        </section>
    );
}
