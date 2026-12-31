import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Beef,
    CalendarDays,
    FileText,
    ImagePlus,
    Images,
    MessageSquare,
    Newspaper,
    PackagePlus,
    PawPrint,
    Sprout,
    type LucideIcon,
} from 'lucide-react';
import CommunicationBadge from '@/components/admin/CommunicationBadge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import adminRoutes, { dashboard } from '@/routes/admin';
import inboxRoutes from '@/routes/admin/inbox';
import visitBookingRoutes from '@/routes/admin/visit-bookings';

type Summary = {
    new_messages: number;
    today_messages: number;
    contacted_messages: number;
    closed_messages: number;
    total_messages: number;
    pending_visit_bookings: number;
    contact_messages: number;
    product_inquiries: number;
    livestock_inquiries: number;
    visit_requests: number;
    products: number;
    livestock: number;
    blog_posts: number;
    gallery_images: number;
};

type SystemSummary = {
    active_products: number;
    active_livestock: number;
    published_posts: number;
    gallery_images: number;
};

type LatestMessage = {
    id: number;
    name: string;
    source_type: string;
    source_label: string;
    subject: string | null;
    status: string;
    received_at: string | null;
    url: string;
};

type RecentActivity = {
    type: 'message' | 'inquiry' | 'blog_post' | 'gallery_upload';
    label: string;
    title: string;
    description: string;
    occurred_at: string | null;
    url: string;
};

type Props = {
    summary: Summary;
    systemSummary: SystemSummary;
    latestMessages: LatestMessage[];
    recentActivity: RecentActivity[];
};

const activityIcons: Record<RecentActivity['type'], LucideIcon> = {
    message: MessageSquare,
    inquiry: Activity,
    blog_post: Newspaper,
    gallery_upload: Images,
};

function formattedDate(value: string | null): string {
    return value ? new Date(value).toLocaleString() : 'Just now';
}

export default function Dashboard({
    summary,
    systemSummary,
    latestMessages,
    recentActivity,
}: Props) {
    const summaryCards: { title: string; value: number; icon: LucideIcon }[] = [
        { title: 'Products', value: summary.products, icon: Sprout },
        { title: 'Livestock', value: summary.livestock, icon: Beef },
        { title: 'Blog / News', value: summary.blog_posts, icon: Newspaper },
        {
            title: 'Gallery Images',
            value: summary.gallery_images,
            icon: Images,
        },
        {
            title: 'Contact Messages',
            value: summary.contact_messages,
            icon: MessageSquare,
        },
        {
            title: 'Product Inquiries',
            value: summary.product_inquiries,
            icon: PackagePlus,
        },
        {
            title: 'Livestock Inquiries',
            value: summary.livestock_inquiries,
            icon: PawPrint,
        },
        {
            title: 'Visit Requests',
            value: summary.visit_requests,
            icon: CalendarDays,
        },
    ];

    const quickActions: {
        title: string;
        description: string;
        href: string;
        icon: LucideIcon;
    }[] = [
        {
            title: 'Add Product',
            description: 'List farm produce',
            href: adminRoutes.products.create().url,
            icon: PackagePlus,
        },
        {
            title: 'Add Livestock',
            description: 'Create a livestock listing',
            href: adminRoutes.livestock.create().url,
            icon: Beef,
        },
        {
            title: 'Add Blog Post',
            description: 'Share a farm update',
            href: adminRoutes.news.create().url,
            icon: FileText,
        },
        {
            title: 'Upload Gallery Image',
            description: 'Add a farm photo',
            href: adminRoutes.gallery.uploads.create().url,
            icon: ImagePlus,
        },
    ];

    const systemCards = [
        {
            title: 'Active Products',
            value: systemSummary.active_products,
        },
        {
            title: 'Active Livestock',
            value: systemSummary.active_livestock,
        },
        {
            title: 'Published Posts',
            value: systemSummary.published_posts,
        },
        {
            title: 'Gallery Images',
            value: systemSummary.gallery_images,
        },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Dashboard"
                    description="A clear overview of your farm content and visitor activity."
                />

                <section
                    aria-label="Content and visitor totals"
                    className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-8"
                >
                    {summaryCards.map(({ title, value, icon: Icon }) => (
                        <Card
                            key={title}
                            className="border-border bg-popover shadow-none transition-shadow duration-200 hover:shadow-sm"
                        >
                            <CardContent className="flex items-start justify-between gap-3 p-4">
                                <div>
                                    <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                                        {title}
                                    </p>
                                    <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                                        {value.toLocaleString()}
                                    </p>
                                </div>
                                <span className="rounded-lg bg-primary/10 p-2 text-primary">
                                    <Icon
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </span>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <section aria-labelledby="quick-actions-heading">
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2
                            id="quick-actions-heading"
                            className="text-lg font-semibold"
                        >
                            Quick actions
                        </h2>
                        <Link
                            href={visitBookingRoutes.index().url}
                            className="text-sm font-medium text-primary hover:underline"
                        >
                            Visit requests
                            {summary.pending_visit_bookings > 0 && (
                                <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs">
                                    {summary.pending_visit_bookings} pending
                                </span>
                            )}
                        </Link>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        {quickActions.map(
                            ({ title, description, href, icon: Icon }) => (
                                <Link
                                    key={title}
                                    href={href}
                                    className="group flex items-center gap-3 rounded-xl border border-border bg-popover p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                >
                                    <span className="rounded-lg bg-primary/10 p-2.5 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                        <Icon
                                            aria-hidden="true"
                                            className="size-5"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-medium text-foreground">
                                            {title}
                                        </span>
                                        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                                            {description}
                                        </span>
                                    </span>
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                                    />
                                </Link>
                            ),
                        )}
                    </div>
                </section>

                <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Recent activity</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Messages, inquiries, news, and gallery updates.
                            </p>
                        </CardHeader>
                        <CardContent className="divide-y divide-border p-0">
                            {recentActivity.map((activity, index) => {
                                const Icon = activityIcons[activity.type];

                                return (
                                    <Link
                                        key={`${activity.type}-${activity.url}-${index}`}
                                        href={activity.url}
                                        className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/50 sm:px-6"
                                    >
                                        <span className="rounded-lg bg-muted p-2 text-primary">
                                            <Icon
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="truncate text-sm font-medium">
                                                    {activity.title}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {activity.label}
                                                </span>
                                            </span>
                                            <span className="mt-1 block truncate text-xs text-muted-foreground">
                                                {activity.description}
                                            </span>
                                        </span>
                                        <time className="shrink-0 text-right text-[11px] text-muted-foreground sm:text-xs">
                                            {formattedDate(
                                                activity.occurred_at,
                                            )}
                                        </time>
                                    </Link>
                                );
                            })}
                            {recentActivity.length === 0 && (
                                <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                    Recent activity will appear here.
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>System summary</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                What visitors can currently discover.
                            </p>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-3">
                            {systemCards.map(({ title, value }) => (
                                <div
                                    key={title}
                                    className="rounded-lg border border-border bg-background p-4"
                                >
                                    <p className="text-xs leading-snug text-muted-foreground">
                                        {title}
                                    </p>
                                    <p className="mt-2 text-2xl font-semibold">
                                        {value.toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </section>

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                            <CardTitle>Recent messages</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                The five latest contact messages and inquiries.
                            </p>
                        </div>
                        <Button asChild size="sm" variant="outline">
                            <Link href={inboxRoutes.index().url}>
                                Open inbox
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="divide-y divide-border p-0">
                        {latestMessages.map((message) => (
                            <div
                                key={message.id}
                                className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                            >
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium">
                                            {message.name}
                                        </span>
                                        <CommunicationBadge
                                            kind="source"
                                            value={message.source_type}
                                        />
                                    </div>
                                    <p className="mt-1 truncate text-sm text-muted-foreground">
                                        {message.subject ||
                                            message.source_label}
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-3 sm:justify-end">
                                    <time className="text-xs text-muted-foreground">
                                        {formattedDate(message.received_at)}
                                    </time>
                                    <CommunicationBadge
                                        kind="status"
                                        value={message.status}
                                    />
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="ghost"
                                        className="text-primary"
                                    >
                                        <Link href={message.url}>View</Link>
                                    </Button>
                                </div>
                            </div>
                        ))}
                        {latestMessages.length === 0 && (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                No visitor messages yet.
                            </p>
                        )}
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                    {[
                        {
                            title: 'New Messages',
                            value: summary.new_messages,
                        },
                        {
                            title: "Today's Messages",
                            value: summary.today_messages,
                        },
                        {
                            title: 'Contacted',
                            value: summary.contacted_messages,
                        },
                        {
                            title: 'Closed',
                            value: summary.closed_messages,
                        },
                        {
                            title: 'Total Messages',
                            value: summary.total_messages,
                        },
                    ].map(({ title, value }) => (
                        <div
                            key={title}
                            className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3"
                        >
                            <span className="text-xs font-medium text-muted-foreground">
                                {title}
                            </span>
                            <span className="text-lg font-semibold">
                                {value.toLocaleString()}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
