import { Link, usePage } from '@inertiajs/react';
import Image from '../ui/Image';
import { Button } from '../ui/button';
import { about, home } from '@/routes';
import productRoutes from '@/routes/products';
import { cn } from '@/lib/utils';
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';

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
];

const PublicHeader = () => {

  const { url } = usePage();

  const isActive = (href: string) =>
    href === '/' ? url === '/' : url.startsWith(href);

  const { siteSettings } = usePage<PageProps>().props;

  return (
    <header className="h-fit w-full px-2 sm:px-4 md:px-6 lg:px-12 py-2 bg-sidebar text-sidebar-foreground border-b flex justify-between items-center">

      {/* logo */}
      <Link href={home()} >
        <div className='w-fit cursor-pointer'>
          <Image
            src={siteSettings.logo ?? undefined}
            alt={`${siteSettings.farm_name} logo`}
            className="h-10 sm:h-12 md:h-16 lg:h-20 shrink-0 rounded-md"
            fallback={
              <div className="size-10 sm:size-12 md:size-16 lg:size-20 shrink-0 rounded-md bg-muted">
              </div>
            }
          />
        </div>
      </Link>

      {/* navigation  */}
      <nav className='w-fit hidden lg:flex'>
        {navItems.map((items) => (

          <Link key={items.title} href={items.href}>
            <Button
              variant="link"
              size="lg"
              className={cn(
                "cursor-pointer px-2 font-semibold ",
                isActive(items.href.url)
                  ? "text-primary scale-125 transition-all duration-200 ease-in-out  "
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {items.title}
            </Button>
          </Link>
        ))}
      </nav>

      {/* action button  */}
      <div className='w-fit hidden lg:block'>
        <Link href={home()}>
          <Button variant="default" size="lg" className='cursor-pointer'>Book a visit</Button>
        </Link>
      </div>


      {/* movile menu  */}
      <Sheet>
        <SheetTrigger asChild className='lg:hidden'>
          <Button variant="outline" className="capitalize text-primary ">Menu</Button>
        </SheetTrigger>
        <SheetContent
          side="right"
          className="data-[side=bottom]:max-h-[50vh] data-[side=top]:max-h-[50vh]"
        >
          <SheetHeader>
            <SheetTitle>Navigation Menu</SheetTitle>
          </SheetHeader>

          <nav className='w-full pl-4 flex flex-col divide-y'>
            {navItems.map((items) => (

              <Link key={items.title} href={items.href} >
                <Button
                  variant="link"
                  size="lg"
                  className={cn(
                    "cursor-pointer px-2 font-semibold ",
                    isActive(items.href.url)
                      ? "text-primary scale-125 transition-all duration-200 ease-in-out "
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {items.title}
                </Button>
              </Link>
            ))}
          </nav>

          <SheetFooter>
            <div className='w-fit'>
              <Link href={home()}>
                <Button variant="default" size="lg" className='cursor-pointer'>Book a visit</Button>
              </Link>
            </div>
          </SheetFooter>
        </SheetContent>
      </Sheet>

    </header>
  )
}

export default PublicHeader