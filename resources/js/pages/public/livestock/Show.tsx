import { Link } from '@inertiajs/react';
import { ChevronRight, HeartHandshake } from 'lucide-react';
import { useState } from 'react';
import InquiryForm from '@/components/public/InquiryForm';
import ShareButton from '@/components/public/ShareButton';
import LivestockCard from '@/components/catalog/LivestockCard';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { home } from '@/routes';
import livestockRoutes from '@/routes/livestock';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';

type LivestockDetail = Omit<
    CatalogLivestock,
    'category' | 'image' | 'image_srcset'
> & {
    description: string | null;
    seo_title: string | null;
    seo_description: string | null;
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
    livestock: LivestockDetail;
    recommendations: CatalogLivestock[];
};

export default function Show({ livestock, recommendations }: Props) {
    const [activeImage, setActiveImage] = useState(0);
    const selectedImage = livestock.images[activeImage];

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
                            href={livestockRoutes.index().url}
                            className="hover:text-foreground"
                        >
                            Livestock
                        </Link>
                        {livestock.category && (
                            <>
                                <ChevronRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                <span>{livestock.category.name}</span>
                            </>
                        )}
                    </nav>

                    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
                        <section
                            aria-label={`${livestock.name} photos`}
                            className="space-y-3"
                        >
                            <Image
                                src={selectedImage?.src ?? undefined}
                                alt={selectedImage?.alt_text ?? livestock.name}
                                className="aspect-square w-full overflow-hidden rounded-md bg-sidebar-accent"
                                srcSet={selectedImage?.srcset ?? undefined}
                                sizes="(max-width: 1023px) 100vw, 50vw"
                                imgProps={{ className: 'object-cover' }}
                                fallback={
                                    <div className="flex aspect-square items-center justify-center rounded-md bg-sidebar-accent text-muted-foreground">
                                        <HeartHandshake
                                            aria-hidden="true"
                                            className="size-12"
                                        />
                                    </div>
                                }
                            />
                            {livestock.images.length > 1 && (
                                <div className="flex gap-3 overflow-x-auto pb-1">
                                    {livestock.images.map((image, index) => (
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
                                                    `${livestock.name} image ${index + 1}`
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
                            {livestock.category && (
                                <p className="text-sm font-medium text-primary">
                                    {livestock.category.name}
                                </p>
                            )}
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                                {livestock.name}
                            </h1>
                            <ShareButton
                                title={livestock.name}
                                text={livestock.description ?? undefined}
                                className="mt-4 w-fit"
                            />
                            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                                {[
                                    livestock.breed,
                                    livestock.gender,
                                    livestock.age,
                                ]
                                    .filter(Boolean)
                                    .join(' · ')}
                            </p>

                            <div className="mt-8 grid gap-4 border-y border-border py-5 sm:grid-cols-2">
                                {[
                                    ['Breed', livestock.breed],
                                    ['Gender', livestock.gender],
                                    ['Age', livestock.age],
                                    ['Health status', livestock.health_status],
                                ]
                                    .filter(([, value]) => value)
                                    .map(([label, value]) => (
                                        <div key={label}>
                                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                                {label}
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-foreground capitalize">
                                                {value}
                                            </p>
                                        </div>
                                    ))}
                            </div>

                            <div className="mt-7">
                                <h2 className="text-lg font-semibold">
                                    About {livestock.name}
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                                    {livestock.description ||
                                        'Raised with care as part of life on our farm.'}
                                </p>
                            </div>

                            <Card className="mt-8 border-border bg-popover shadow-none">
                                <CardContent className="flex items-start gap-3 p-4">
                                    <HeartHandshake
                                        aria-hidden="true"
                                        className="mt-0.5 size-5 shrink-0 text-primary"
                                    />
                                    <div>
                                        <h2 className="font-medium">
                                            Cared for on our farm
                                        </h2>
                                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                            Every animal is part of our farm
                                            family. Contact us to learn more or
                                            arrange a visit.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                            <InquiryForm
                                sourceType="livestock"
                                sourceName={livestock.name}
                                submitUrl={livestock.inquiry_url}
                            />
                            <Button
                                asChild
                                variant="outline"
                                className="mt-5 w-fit"
                            >
                                <Link href={livestockRoutes.index().url}>
                                    Back to livestock
                                </Link>
                            </Button>
                        </section>
                    </div>

                    {recommendations.length > 0 && (
                        <section className="mt-14 border-t border-border pt-8">
                            <header className="mb-5">
                                <h2 className="text-2xl font-semibold tracking-tight">
                                    Meet more of our animals
                                </h2>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    Discover more livestock from our farm.
                                </p>
                            </header>
                            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                {recommendations.map((animal) => (
                                    <LivestockCard
                                        key={animal.id}
                                        livestock={animal}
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
