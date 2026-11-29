import { Head, Link } from '@inertiajs/react';
import { Mail, MapPin, Phone, Globe } from 'lucide-react';
import { home } from '@/routes';

type Props = {
    siteSettings: {
        farm_name: string;
        phone: string | null;
        email: string | null;
        website: string | null;
        address: string | null;
    };
};

export default function Contact({ siteSettings }: Props) {
    return (
        <>
            <Head title="Contact us" />

            <main className="bg-background px-4 py-6 sm:px-8 md:py-8 lg:px-12 lg:py-10">
                <div className="mx-auto max-w-7xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={home()} className="hover:text-foreground">
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-foreground">
                            Contact
                        </span>
                    </nav>

                    <header>
                        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            Contact {siteSettings.farm_name}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Have a question about our farm, products, or visits?
                            We'd be glad to hear from you.
                        </p>
                    </header>

                    <section
                        aria-label="Contact information"
                        className="mt-8 grid gap-4 sm:grid-cols-2"
                    >
                        {siteSettings.phone && (
                            <a
                                href={`tel:${siteSettings.phone}`}
                                className="flex items-start gap-3 rounded-lg bg-popover p-5 transition-colors hover:bg-accent"
                            >
                                <Phone
                                    aria-hidden="true"
                                    className="mt-0.5 size-5 shrink-0 text-primary"
                                />
                                <span>
                                    <span className="block font-medium">
                                        Phone
                                    </span>
                                    <span className="mt-1 block text-sm text-muted-foreground">
                                        {siteSettings.phone}
                                    </span>
                                </span>
                            </a>
                        )}
                        {siteSettings.email && (
                            <a
                                href={`mailto:${siteSettings.email}`}
                                className="flex items-start gap-3 rounded-lg bg-popover p-5 transition-colors hover:bg-accent"
                            >
                                <Mail
                                    aria-hidden="true"
                                    className="mt-0.5 size-5 shrink-0 text-primary"
                                />
                                <span>
                                    <span className="block font-medium">
                                        Email
                                    </span>
                                    <span className="mt-1 block text-sm text-muted-foreground">
                                        {siteSettings.email}
                                    </span>
                                </span>
                            </a>
                        )}
                        {siteSettings.website && (
                            <a
                                href={siteSettings.website}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-start gap-3 rounded-lg bg-popover p-5 transition-colors hover:bg-accent"
                            >
                                <Globe
                                    aria-hidden="true"
                                    className="mt-0.5 size-5 shrink-0 text-primary"
                                />
                                <span>
                                    <span className="block font-medium">
                                        Website
                                    </span>
                                    <span className="mt-1 block text-sm break-all text-muted-foreground">
                                        {siteSettings.website}
                                    </span>
                                </span>
                            </a>
                        )}
                        {siteSettings.address && (
                            <div className="flex items-start gap-3 rounded-lg bg-popover p-5">
                                <MapPin
                                    aria-hidden="true"
                                    className="mt-0.5 size-5 shrink-0 text-primary"
                                />
                                <span>
                                    <span className="block font-medium">
                                        Address
                                    </span>
                                    <span className="mt-1 block text-sm text-muted-foreground">
                                        {siteSettings.address}
                                    </span>
                                </span>
                            </div>
                        )}
                        {!siteSettings.phone &&
                            !siteSettings.email &&
                            !siteSettings.website &&
                            !siteSettings.address && (
                                <p className="rounded-lg bg-popover p-5 text-sm text-muted-foreground sm:col-span-2">
                                    Contact details are not available right now.
                                    Please check back soon.
                                </p>
                            )}
                    </section>
                </div>
            </main>
        </>
    );
}
