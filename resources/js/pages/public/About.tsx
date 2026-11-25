import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import SiteFavicon from '@/components/site-favicon';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from '@/components/ui/Image';
import { home } from '@/routes';
import type { SiteSetting } from '@/types/site-settings';

type PageProps = {
    siteSettings: Pick<SiteSetting, 'farm_name'>;
    hero_image: string | null;
};

type InfoCardProps = {
    title: string;
    description: string;
    className?: string;
};

const farmValues = [
    {
        title: 'Our mission',
        description:
            'Share farm products, knowledge and meaningful experiences with our community.',
    },
    {
        title: 'Our vision',
        description: 'A thriving farm connected to the people it serves.',
    },
    {
        title: 'Our values',
        description:
            'Care for the land. Honest conversations. A willingness to learn.',
    },
];

function InfoCard({ title, description, className }: InfoCardProps) {
    return (
        <Card
            className={`h-full rounded-md border-0 p-5 shadow-none ${className ?? ''}`}
        >
            <CardContent className="p-0">
                <h3 className="font-semibold text-foreground">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}

export default function About() {
    const { siteSettings, hero_image: heroImage } = usePage<PageProps>().props;

    return (
        <>
            <SiteFavicon />
            <Head title="About" />

            <main className="bg-background px-4 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10">
                <div className="mx-auto max-w-7xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link
                            href={home()}
                            className="transition-colors hover:text-foreground"
                        >
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-foreground">
                            About
                        </span>
                    </nav>

                    <header className="mb-7">
                        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            A farm with room for connection.
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Meet {siteSettings.farm_name}, rooted in the hills
                            of Nepal.
                        </p>
                    </header>

                    <Image
                        src={heroImage ?? undefined}
                        alt={`Fresh produce from ${siteSettings.farm_name}`}
                        loading="eager"
                        className="h-64 w-full overflow-hidden rounded-md sm:h-72 lg:h-96"
                        imgProps={{ className: 'object-cover' }}
                        fallback={
                            <div className="flex h-64 w-full items-center justify-center rounded-md bg-sidebar-accent px-6 text-center text-sm text-muted-foreground sm:h-72 lg:h-96">
                                Seasonal produce from our farm
                            </div>
                        }
                    />

                    <section className="mt-10 grid gap-5 md:mt-12 md:grid-cols-5 md:gap-10">
                        <h2 className="text-lg font-semibold text-foreground md:col-span-2">
                            Our story
                        </h2>
                        <div className="md:col-span-3">
                            <h3 className="text-xl leading-snug font-semibold text-foreground sm:text-2xl">
                                Agriculture is more than what we grow.
                            </h3>
                            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                                It is the care given to animals, the patience
                                behind each season, and the relationships built
                                along the way.
                            </p>
                            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                                {siteSettings.farm_name} brings agricultural
                                products, livestock, services and farm visits
                                together in one place. We welcome people who
                                want to learn, ask questions and get closer to
                                the land.
                            </p>
                        </div>
                    </section>

                    <section
                        aria-label="Our mission, vision and values"
                        className="mt-10 grid gap-4 md:mt-12 md:grid-cols-3"
                    >
                        {farmValues.map((value) => (
                            <InfoCard
                                key={value.title}
                                title={value.title}
                                description={value.description}
                                className="bg-sidebar-accent"
                            />
                        ))}
                    </section>

                    <section className="mt-10 md:mt-12">
                        <header>
                            <h2 className="text-lg font-semibold text-foreground">
                                The people behind the farm
                            </h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                A shared commitment to the land, the livestock,
                                and the community.
                            </p>
                        </header>

                        <div className="mt-6">
                            <InfoCard
                                title="Farm owner & management"
                                description="Meet the people caring for the farm. Team profiles and approved photographs will be added before launch."
                                className="bg-popover"
                            />
                        </div>

                        <Button asChild size="sm" className="mt-5">
                            <Link href={home()}>
                                Visit our farm
                                <ArrowRight aria-hidden="true" />
                            </Link>
                        </Button>
                    </section>
                </div>
            </main>
        </>
    );
}
