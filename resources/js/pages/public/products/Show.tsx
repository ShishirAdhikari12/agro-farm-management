import { Link } from '@inertiajs/react';
import { ChevronRight, PackageCheck } from 'lucide-react';
import { useState } from 'react';
import InquiryForm from '@/components/public/InquiryForm';
import ShareButton from '@/components/public/ShareButton';
import ProductCard from '@/components/catalog/ProductCard';
import StatusBadge from '@/components/catalog/StatusBadge';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { home } from '@/routes';
import productRoutes from '@/routes/products';
import type { CatalogProduct } from '@/components/catalog/types';

type ProductDetail = Omit<
    CatalogProduct,
    'category' | 'image' | 'image_srcset'
> & {
    description: string | null;
    availability_status: string;
    inquiry_url: string;
    category: { name: string; slug: string } | null;
    images: {
        id: number;
        src: string | null;
        thumbnail: string | null;
        srcset: string | null;
        alt_text: string | null;
    }[];
};

type Props = {
    product: ProductDetail;
    recommendations: CatalogProduct[];
};

export default function Show({ product, recommendations }: Props) {
    const [activeImage, setActiveImage] = useState(0);
    const selectedImage = product.images[activeImage];

    return (
        <>
            <div className="bg-background px-4 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10">
                <div className="mx-auto max-w-7xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={home()} className="hover:text-foreground">
                            Home
                        </Link>
                        <ChevronRight aria-hidden="true" className="size-4" />
                        <Link
                            href={productRoutes.index().url}
                            className="hover:text-foreground"
                        >
                            Products
                        </Link>
                        {product.category && (
                            <>
                                <ChevronRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                <span>{product.category.name}</span>
                            </>
                        )}
                    </nav>

                    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                        <section
                            aria-label={`${product.name} photos`}
                            className="space-y-3"
                        >
                            <Image
                                src={selectedImage?.src ?? undefined}
                                alt={selectedImage?.alt_text ?? product.name}
                                className="aspect-square w-full overflow-hidden rounded-md bg-sidebar-accent"
                                srcSet={selectedImage?.srcset ?? undefined}
                                sizes="(max-width: 1023px) 100vw, 50vw"
                                imgProps={{ className: 'object-cover' }}
                                fallback={
                                    <div className="flex aspect-square items-center justify-center rounded-md bg-sidebar-accent text-muted-foreground">
                                        <PackageCheck
                                            aria-hidden="true"
                                            className="size-12"
                                        />
                                    </div>
                                }
                            />
                            {product.images.length > 1 && (
                                <div className="flex gap-3 overflow-x-auto pb-1">
                                    {product.images.map((image, index) => (
                                        <button
                                            key={image.id}
                                            type="button"
                                            aria-label={`View image ${index + 1}`}
                                            aria-pressed={activeImage === index}
                                            onClick={() =>
                                                setActiveImage(index)
                                            }
                                            className={`shrink-0 rounded-md border-2 ${activeImage === index ? 'border-primary' : 'border-transparent'}`}
                                        >
                                            <Image
                                                src={
                                                    image.thumbnail ??
                                                    image.src ??
                                                    undefined
                                                }
                                                alt={
                                                    image.alt_text ??
                                                    `${product.name} image ${index + 1}`
                                                }
                                                className="size-20 rounded-sm bg-sidebar-accent"
                                                imgProps={{
                                                    className: 'object-cover',
                                                }}
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="flex flex-col">
                            {product.category && (
                                <p className="text-sm font-medium text-primary">
                                    {product.category.name}
                                </p>
                            )}
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                                {product.name}
                            </h1>
                            <ShareButton
                                title={product.name}
                                text={
                                    product.short_description ??
                                    product.description ??
                                    undefined
                                }
                                className="mt-4 w-fit"
                            />
                            {product.short_description && (
                                <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                                    {product.short_description}
                                </p>
                            )}
                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <StatusBadge
                                    status={product.availability_status}
                                />
                                {product.price && (
                                    <p className="text-lg font-semibold text-foreground">
                                        {product.currency ?? 'NPR'}{' '}
                                        {Number(product.price).toLocaleString()}
                                    </p>
                                )}
                            </div>

                            <div className="mt-8 border-t border-border pt-6">
                                <h2 className="text-lg font-semibold">
                                    About this product
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                    {product.description ||
                                        product.short_description ||
                                        'Ask us for more information about this farm product.'}
                                </p>
                            </div>

                            <Card className="mt-8 border-border bg-popover shadow-none">
                                <CardContent className="flex items-start gap-3 p-4">
                                    <PackageCheck
                                        aria-hidden="true"
                                        className="mt-0.5 size-5 shrink-0 text-primary"
                                    />
                                    <div>
                                        <h2 className="font-medium">
                                            Thoughtfully grown on our farm
                                        </h2>
                                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                            Availability may change with the
                                            season. Contact the farm to learn
                                            more.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                            <InquiryForm
                                sourceType="product"
                                sourceName={product.name}
                                submitUrl={product.inquiry_url}
                            />
                            <Button
                                asChild
                                variant="outline"
                                className="mt-5 w-fit"
                            >
                                <Link href={productRoutes.index().url}>
                                    Back to products
                                </Link>
                            </Button>
                        </section>
                    </div>

                    {recommendations.length > 0 && (
                        <section className="mt-14 border-t border-border pt-8">
                            <header className="mb-5">
                                <h2 className="text-2xl font-semibold tracking-tight">
                                    You may also enjoy
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    A few more things from our farm.
                                </p>
                            </header>
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                {recommendations.map((recommendation) => (
                                    <ProductCard
                                        key={recommendation.id}
                                        product={recommendation}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </>
    );
}
