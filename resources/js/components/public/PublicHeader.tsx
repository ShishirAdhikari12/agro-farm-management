import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Image from '../ui/Image';
import { Button } from '../ui/button';
import GlobalSearch from './GlobalSearch';
import { about, contact, faq, home } from '@/routes';
import livestockRoutes from '@/routes/livestock';
import productRoutes from '@/routes/products';
import newsRoutes from '@/routes/news';
import galleryRoutes from '@/routes/gallery';
import visitBookingRoutes from '@/routes/visit-bookings';
import { cn } from '@/lib/utils';
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '../ui/sheet';

type PageProps = {
    siteSettings: {
        farm_name: string;
        logo: string | null;
        favicon: string | null;
    };
};

const navItems = [
    {
        title: 'Home',
        href: home(),
    },
    {
        title: 'About',
        href: about(),
    },
    {
        title: 'Products',
        href: productRoutes.index(),
    },
    {
        title: 'Livestock',
        href: livestockRoutes.index(),
    },
    {
        title: 'News',
        href: newsRoutes.index(),
    },
    {
        title: 'Gallery',
        href: galleryRoutes.index(),
    },
    {
        title: 'FAQ',
        href: faq(),
    },
    {
        title: 'Contact',
        href: contact(),
    },
];

const PublicHeader = () => {
    const { url } = usePage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isActive = (href: string) =>
        href === '/' ? url === '/' : url.startsWith(href);

    const { siteSettings } = usePage<PageProps>().props;

    return (
        <header className="sticky top-0 z-40 flex h-fit w-full shrink-0 items-center justify-between border-b bg-sidebar px-2 py-2 text-sidebar-foreground sm:px-4 md:px-6 lg:px-6 xl:px-12">
            <Link
                href={home()}
                className="flex min-w-0 items-center gap-2 sm:gap-3"
            >
                <div className="shrink-0">
                    <Image
                        src={siteSettings.logo ?? undefined}
                        alt={`${siteSettings.farm_name} logo`}
                        loading="eager"
                        fetchPriority="high"
                        className="size-10 rounded-md sm:size-12 md:size-14"
                        imgProps={{
                            className: 'size-full rounded-md object-contain',
                        }}
                        fallback={
                            <div className="size-10 rounded-md bg-muted sm:size-12 md:size-14"></div>
                        }
                    />
                </div>
                <span className="max-w-56 min-w-0 text-sm leading-tight font-semibold [overflow-wrap:anywhere] sm:max-w-64 sm:text-base lg:max-w-40 lg:text-sm xl:max-w-64 xl:text-base">
                    {siteSettings.farm_name}
                </span>
            </Link>

            {/* navigation  */}
            <nav className="hidden w-fit lg:flex">
                {navItems.map((items) => (
                    <Link key={items.title} href={items.href}>
                        <Button
                            variant="link"
                            size="lg"
                            className={cn(
                                'cursor-pointer px-1 text-xs font-semibold xl:px-2 xl:text-sm',
                                isActive(items.href.url)
                                    ? 'scale-110 text-sidebar-primary underline underline-offset-4'
                                    : 'text-sidebar-foreground/80 hover:text-sidebar-foreground',
                            )}
                        >
                            {items.title}
                        </Button>
                    </Link>
                ))}
            </nav>

            <GlobalSearch className="hidden w-36 shrink-0 lg:block xl:w-56" />

            {/* action button  */}
            <div className="hidden w-fit lg:block">
                <Link href={visitBookingRoutes.create()}>
                    <Button
                        variant="default"
                        size="lg"
                        className="cursor-pointer px-3 text-xs xl:px-6 xl:text-sm"
                    >
                        Book a visit
                    </Button>
                </Link>
            </div>

            {/* movile menu  */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild className="lg:hidden">
                    <Button
                        variant="outline"
                        className="text-primary capitalize"
                    >
                        Menu
                    </Button>
                </SheetTrigger>
                <SheetContent
                    side="right"
                    className="bg-sidebar data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh]"
                >
                    <SheetHeader>
                        <SheetTitle className="text-sidebar-foreground">
                            Navigation Menu
                        </SheetTitle>
                    </SheetHeader>

                    <GlobalSearch
                        className="px-4 pt-4"
                        onSearch={() => setMobileMenuOpen(false)}
                    />

                    <nav className="flex w-full flex-col divide-y pl-4">
                        {navItems.map((items) => (
                            <Link key={items.title} href={items.href}>
                                <Button
                                    variant="link"
                                    size="lg"
                                    className={cn(
                                        'cursor-pointer px-2 font-semibold',
                                        isActive(items.href.url)
                                            ? 'scale-110 text-sidebar-primary underline underline-offset-4'
                                            : 'text-sidebar-foreground/80 hover:text-sidebar-foreground',
                                    )}
                                >
                                    {items.title}
                                </Button>
                            </Link>
                        ))}
                    </nav>

                    <SheetFooter>
                        <div className="w-fit">
                            <Link href={visitBookingRoutes.create()}>
                                <Button
                                    variant="default"
                                    size="lg"
                                    className="cursor-pointer"
                                >
                                    Book a visit
                                </Button>
                            </Link>
                        </div>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
        </header>
    );
};

export default PublicHeader;
