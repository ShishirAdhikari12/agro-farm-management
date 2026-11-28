import { Link, usePage } from '@inertiajs/react';
import Image from '../ui/Image';
import { Button } from '../ui/button';
import { about, home } from '@/routes';
import livestockRoutes from '@/routes/livestock';
import productRoutes from '@/routes/products';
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
];

const PublicHeader = () => {
    const { url } = usePage();

    const isActive = (href: string) =>
        href === '/' ? url === '/' : url.startsWith(href);

    const { siteSettings } = usePage<PageProps>().props;

    return (
        <header className="flex h-fit w-full items-center justify-between border-b bg-sidebar px-2 py-2 text-sidebar-foreground sm:px-4 md:px-6 lg:px-12">
            {/* logo */}
            <Link href={home()}>
                <div className="w-fit cursor-pointer">
                    <Image
                        src={siteSettings.logo ?? undefined}
                        alt={`${siteSettings.farm_name} logo`}
                        loading="eager"
                        fetchPriority="high"
                        className="h-10 shrink-0 rounded-md sm:h-12 md:h-16 lg:h-20"
                        fallback={
                            <div className="size-10 shrink-0 rounded-md bg-muted sm:size-12 md:size-16 lg:size-20"></div>
                        }
                    />
                </div>
            </Link>

            {/* navigation  */}
            <nav className="hidden w-fit lg:flex">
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

            {/* action button  */}
            <div className="hidden w-fit lg:block">
                <Link href={home()}>
                    <Button
                        variant="default"
                        size="lg"
                        className="cursor-pointer"
                    >
                        Book a visit
                    </Button>
                </Link>
            </div>

            {/* movile menu  */}
            <Sheet>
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
                    className="data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh] bg-sidebar"
                >
                    <SheetHeader>
                        <SheetTitle className='text-sidebar-foreground'>Navigation Menu</SheetTitle>
                    </SheetHeader>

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
                            <Link href={home()}>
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
