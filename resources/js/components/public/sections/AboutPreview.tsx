import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { about } from '@/routes';
import type { SiteSetting } from '@/types/site-settings';

type Props = {
    siteSettings: SiteSetting;
};

export default function AboutPreview({ siteSettings }: Props) {
    return (
        <section
            aria-labelledby="about-preview-heading"
            className="scroll-reveal mt-10 md:mt-14"
        >
            <Card className="grid overflow-hidden border-border bg-popover p-0 shadow-none md:grid-cols-2">
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        A little about us
                    </p>
                    <h2
                        id="about-preview-heading"
                        className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        A farm with room for connection.
                    </h2>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {siteSettings.hero_subtitle ||
                            `${siteSettings.farm_name} brings farm products, livestock, and meaningful experiences together for our community.`}
                    </p>
                    <Button asChild variant="outline" className="mt-6 w-fit">
                        <Link href={about()}>
                            Get to know our farm
                            <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                    </Button>
                </div>

                <Image
                    src={siteSettings.hero_image ?? undefined}
                    srcSet={siteSettings.hero_image_srcset ?? undefined}
                    sizes="(min-width: 768px) 50vw, 100vw"
                    alt={`The farm at ${siteSettings.farm_name}`}
                    className="h-56 w-full bg-sidebar-accent sm:h-72 md:h-full md:min-h-80"
                    imgProps={{
                        className:
                            'object-cover transition-transform duration-500 hover:scale-[1.02]',
                    }}
                    fallback={
                        <div className="flex h-56 items-center justify-center bg-sidebar-accent px-6 text-center text-sm text-muted-foreground sm:h-72 md:h-full md:min-h-80">
                            A closer look at life on our farm
                        </div>
                    }
                />
            </Card>
        </section>
    );
}
