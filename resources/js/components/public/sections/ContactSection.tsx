import { Link } from '@inertiajs/react';
import { Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { contact } from '@/routes';
import type { SiteSetting } from '@/types/site-settings';

type Props = {
    siteSettings: Pick<SiteSetting, 'phone' | 'email'>;
};

export default function ContactSection({ siteSettings }: Props) {
    return (
        <section
            aria-labelledby="home-contact-heading"
            className="mt-10 grid overflow-hidden rounded-2xl border border-border shadow-sm md:mt-14 md:grid-cols-[1.4fr_1fr]"
        >
            <div className="flex flex-col justify-center bg-secondary p-6 text-secondary-foreground sm:p-8 lg:p-10">
                <h2
                    id="home-contact-heading"
                    className="text-xl font-bold sm:text-2xl"
                >
                    For any help or queries
                    <span className="block">please contact us</span>
                </h2>

                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
                    {siteSettings.phone && (
                        <a
                            href={`tel:${siteSettings.phone}`}
                            className="inline-flex items-center gap-2 hover:underline"
                        >
                            <Phone aria-hidden="true" className="size-4" />
                            {siteSettings.phone}
                        </a>
                    )}
                    {siteSettings.email && (
                        <a
                            href={`mailto:${siteSettings.email}`}
                            className="inline-flex items-center gap-2 hover:underline"
                        >
                            <Mail aria-hidden="true" className="size-4" />
                            {siteSettings.email}
                        </a>
                    )}
                    {!siteSettings.phone && !siteSettings.email && (
                        <p className="text-sm">
                            Our team is happy to help with your questions.
                        </p>
                    )}
                </div>
            </div>

            <div className="flex flex-col items-start justify-center gap-3 bg-primary p-6 text-primary-foreground sm:p-8 md:items-center lg:p-10">
                <p className="text-lg font-semibold">We're here to help</p>
                <Button
                    asChild
                    size="lg"
                    className="bg-background text-primary hover:bg-background/90"
                >
                    <Link href={contact()}>Contact us</Link>
                </Button>
            </div>
        </section>
    );
}
