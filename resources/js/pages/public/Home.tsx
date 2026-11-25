import { Head, Link } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';
import ProductCard from '@/components/catalog/ProductCard';
import type { CatalogProduct } from '@/components/catalog/types';
import Hero from '@/components/public/Hero';
import productRoutes from '@/routes/products';
import type { SiteSetting } from '@/types/site-settings';

type Props = {
    siteSettings: SiteSetting;
    featuredProducts: CatalogProduct[];
};

export default function Home({ siteSettings, featuredProducts }: Props) {
    return (
        <>
            <SiteFavicon />

            <Head title="" />

            <main className="bg-background p-4 md:p-8 lg:px-12 lg:py-8">
                <Hero siteSettings={siteSettings} />
                {featuredProducts.length > 0 && (
                    <section
                        aria-labelledby="featured-products-heading"
                        className="mt-10 w-full md:mt-14"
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
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                Explore all products
                            </Link>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {featuredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </>
    );
}