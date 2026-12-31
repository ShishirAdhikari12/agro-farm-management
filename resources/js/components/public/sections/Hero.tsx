import { Link } from '@inertiajs/react';
import { ArrowRight, Leaf, Mail, MapPin, Phone } from 'lucide-react';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { contact } from '@/routes';
import productRoutes from '@/routes/products';
import visitBookings from '@/routes/visit-bookings';
import type { SiteSetting } from '@/types/site-settings';

type Props = {
    siteSettings: SiteSetting;
};

export default function Hero({ siteSettings }: Props) {
    return (
        <section
            aria-labelledby="home-hero-heading"
            className="overflow-hidden"
        >
            <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-10 xl:gap-14">
                <div className="flex flex-col justify-center py-2 sm:py-5 lg:py-8">
                    <p className="inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-wide text-primary">
                        <Leaf aria-hidden="true" className="size-4" />
                        {siteSettings.tagline || siteSettings.farm_name}
                    </p>
                    <h1
                        id="home-hero-heading"
                        className="mt-5 max-w-2xl text-4xl leading-[1.08] font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl"
                    >
                        {siteSettings.hero_title ||
                            `Welcome to ${siteSettings.farm_name}`}
                    </h1>
                    <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                        {siteSettings.hero_subtitle ||
                            'Discover farm-grown products, meet our livestock, and experience the care behind each season.'}
                    </p>

                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                        <Button asChild size="lg">
                            <Link href={visitBookings.create().url}>
                                Book a farm visit
                                <ArrowRight
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            size="lg"
                            className="border-primary/30"
                        >
                            <Link href={productRoutes.index().url}>
                                Explore products
                            </Link>
                        </Button>
                    </div>

                    <p className="mt-6 max-w-lg text-sm font-medium text-primary">
                        Farm-grown produce
                        <span className="mx-2 text-border" aria-hidden="true">
                            /
                        </span>
                        Livestock
                        <span className="mx-2 text-border" aria-hidden="true">
                            /
                        </span>
                        Farm visits
                    </p>
                </div>

                <Image
                    src={siteSettings.hero_image ?? undefined}
                    srcSet={siteSettings.hero_image_srcset ?? undefined}
                    sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
                    alt={`A view of ${siteSettings.farm_name}`}
                    loading="eager"
                    fetchPriority="high"
                    className="h-64 w-full overflow-hidden rounded-2xl bg-sidebar-accent sm:h-80 lg:h-[31rem] xl:h-[35rem]"
                    imgProps={{ className: 'object-cover' }}
                    fallback={
                        <div className="flex h-64 items-center justify-center rounded-2xl bg-sidebar-accent px-6 text-center text-sm text-muted-foreground sm:h-80 lg:h-[31rem] xl:h-[35rem]">
                            A view of {siteSettings.farm_name}
                        </div>
                    }
                />
            </div>

            <div className="mt-7 grid gap-5 bg-secondary px-5 py-6 text-secondary-foreground sm:grid-cols-2 sm:px-7 lg:mt-9 lg:grid-cols-[minmax(9rem,1fr)_minmax(0,1.25fr)_minmax(0,1.3fr)_auto] lg:items-center lg:gap-5 lg:px-8">
                <div>
                    <p className="text-xs font-semibold tracking-[0.16em] uppercase">
                        Quick contact
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                        We’d love to hear from you.
                    </p>
                </div>

                <div className="flex items-start gap-3">
                    <MapPin
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0"
                    />
                    <div className="min-w-0">
                        <p className="text-xs font-semibold tracking-wide uppercase">
                            Address
                        </p>
                        <p className="mt-1 text-sm leading-snug whitespace-pre-line">
                            {siteSettings.address ||
                                'Address details available on our Contact page'}
                        </p>
                    </div>
                </div>

                <div className="min-w-0">
                    <p className="text-xs font-semibold tracking-wide uppercase">
                        Get in touch
                    </p>
                    <div className="mt-1.5 flex flex-col gap-1.5">
                        {siteSettings.phone && (
                            <a
                                href={`tel:${siteSettings.phone}`}
                                className="flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-75"
                            >
                                <Phone
                                    aria-hidden="true"
                                    className="size-3.5 shrink-0"
                                />
                                <span className="break-words">
                                    {siteSettings.phone}
                                </span>
                            </a>
                        )}
                        {siteSettings.email && (
                            <a
                                href={`mailto:${siteSettings.email}`}
                                className="flex items-center gap-2 text-sm font-medium transition-opacity hover:opacity-75"
                            >
                                <Mail
                                    aria-hidden="true"
                                    className="size-3.5 shrink-0"
                                />
                                <span className="break-words">
                                    {siteSettings.email}
                                </span>
                            </a>
                        )}
                        {!siteSettings.phone && !siteSettings.email && (
                            <span className="text-sm">
                                Use our Contact page to reach us.
                            </span>
                        )}
                    </div>
                </div>

                <Button
                    asChild
                    size="sm"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-fit"
                >
                    <Link href={contact()}>
                        Contact us
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                </Button>
            </div>
        </section>
    );
}
