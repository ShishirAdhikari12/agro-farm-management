import { Link, usePage } from '@inertiajs/react';
import { about, contact, faq, home } from '@/routes';
import livestockRoutes from '@/routes/livestock';
import productRoutes from '@/routes/products';
import newsRoutes from '@/routes/news';
import galleryRoutes from '@/routes/gallery';
import visitBookingRoutes from '@/routes/visit-bookings';
import type { SiteSetting } from '@/types/site-settings';

type FooterLink = {
    label: string;
    href?: string;
};

type FooterLinkGroupProps = {
    title: string;
    links: FooterLink[];
};

type PageProps = {
    siteSettings: SiteSetting;
};

const exploreLinks: FooterLink[] = [
    { label: 'News', href: newsRoutes.index().url },
    { label: 'Products', href: productRoutes.index().url },
    { label: 'Livestock', href: livestockRoutes.index().url },
    { label: 'Services' },
    { label: 'Agro-tourism' },
];

const helpfulLinks: FooterLink[] = [
    { label: 'About', href: about().url },
    { label: 'Contact', href: contact().url },
    { label: 'Book a visit', href: visitBookingRoutes.create().url },
    { label: 'Gallery', href: galleryRoutes.index().url },
    { label: 'FAQ', href: faq().url },
    { label: 'Privacy policy' },
];

function FooterLinkGroup({ title, links }: FooterLinkGroupProps) {
    return (
        <nav aria-label={title}>
            <h2 className="font-semibold">{title}</h2>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
                {links.map(({ label, href }) => (
                    <li key={label}>
                        {href ? (
                            <Link
                                href={href}
                                className="transition-colors hover:text-primary-foreground"
                            >
                                {label}
                            </Link>
                        ) : (
                            <span>{label}</span>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default function PublicFooter() {
    const { url, props } = usePage<PageProps>();

    if (
        url !== home().url &&
        !url.startsWith(`${home().url}?`) &&
        !url.startsWith(about().url) &&
        !url.startsWith(contact().url) &&
        !url.startsWith(faq().url) &&
        !url.startsWith(newsRoutes.index().url) &&
        !url.startsWith(galleryRoutes.index().url) &&
        !url.startsWith(visitBookingRoutes.create().url) &&
        !url.startsWith(productRoutes.index().url) &&
        !url.startsWith(livestockRoutes.index().url)
    ) {
        return <div>footer</div>;
    }

    const { farm_name: farmName } = props.siteSettings;

    return (
        <footer className="bg-primary text-primary-foreground">
            <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 sm:grid-cols-3 sm:px-8 lg:px-12">
                <div>
                    <p className="text-lg font-semibold">{farmName}</p>
                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
                        Agriculture, livestock and life on the land. Rooted in
                        the hills of Nepal.
                    </p>
                </div>

                <FooterLinkGroup title="Explore" links={exploreLinks} />
                <FooterLinkGroup title="Helpful links" links={helpfulLinks} />
            </div>

            <div className="border-t border-primary-foreground/20 px-6 py-4 text-xs text-primary-foreground/80 sm:px-8 lg:px-12">
                <p className="mx-auto max-w-7xl">
                    &copy; {new Date().getFullYear()} {farmName}. All rights
                    reserved.
                </p>
            </div>
        </footer>
    );
}
