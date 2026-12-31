import { Link } from '@inertiajs/react';
import {
    Beef,
    BookOpen,
    CalendarDays,
    CircleHelp,
    FolderGit2,
    Inbox,
    Images,
    LayoutGrid,
    Newspaper,
    Package,
    Settings,
    Star,
    Tags,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes/admin';
import categoryRoutes from '@/routes/admin/categories';
import livestockCategoryRoutes from '@/routes/admin/livestock-categories';
import livestockRoutes from '@/routes/admin/livestock';
import productRoutes from '@/routes/admin/products';
import type { NavItem } from '@/types';
// import siteSettingsRoutes from '@/routes/siteSettingsRoutes';
import siteSettingsRoutes from '@/routes/admin/siteSettingsRoutes';
import inboxRoutes from '@/routes/admin/inbox';
import faqRoutes from '@/routes/admin/faqs';
import testimonialRoutes from '@/routes/admin/testimonials';
import blogPostRoutes from '@/routes/admin/news';
import galleryRoutes from '@/routes/admin/gallery';
import visitBookingRoutes from '@/routes/admin/visit-bookings';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Inbox',
        href: inboxRoutes.index(),
        icon: Inbox,
    },
    {
        title: 'Visit Bookings',
        href: visitBookingRoutes.index(),
        icon: CalendarDays,
    },
    {
        title: 'Testimonials',
        href: testimonialRoutes.index(),
        icon: Star,
    },
    {
        title: 'FAQs',
        href: faqRoutes.index(),
        icon: CircleHelp,
    },
    {
        title: 'News',
        href: blogPostRoutes.index(),
        icon: Newspaper,
    },
    {
        title: 'Gallery',
        href: galleryRoutes.index(),
        icon: Images,
    },
    {
        title: 'Products',
        href: productRoutes.index(),
        icon: Package,
    },
    {
        title: 'Categories',
        href: categoryRoutes.index(),
        icon: Tags,
    },
    {
        title: 'Livestock',
        href: livestockRoutes.index(),
        icon: Beef,
    },
    {
        title: 'Livestock categories',
        href: livestockCategoryRoutes.index(),
        icon: Tags,
    },
    {
        title: 'Site Settings',
        href: siteSettingsRoutes.edit(),
        icon: Settings,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            className="h-auto min-h-12 items-start py-2"
                            asChild
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
