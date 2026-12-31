import { Head, Link } from '@inertiajs/react';
import CommunicationBadge from '@/components/admin/CommunicationBadge';
import Heading from '@/components/heading';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { dashboard } from '@/routes/admin';
import inboxRoutes from '@/routes/admin/inbox';
import visitBookingRoutes from '@/routes/admin/visit-bookings';

type Summary = {
    new_messages: number;
    today_messages: number;
    contacted_messages: number;
    closed_messages: number;
    total_messages: number;
    pending_visit_bookings: number;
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

type Props = {
    summary: Summary;
    latestMessages: LatestMessage[];
};

export default function Dashboard({ summary, latestMessages }: Props) {
    const summaryCards = [
        { title: 'New Messages', value: summary.new_messages },
        { title: "Today's Messages", value: summary.today_messages },
        { title: 'Contacted', value: summary.contacted_messages },
        { title: 'Closed', value: summary.closed_messages },
        { title: 'Total Messages', value: summary.total_messages },
    ];

    return (
        <>
            <Head title="Dashboard" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Dashboard"
                    description="A quick overview of visitor messages, inquiries, and visit bookings."
                />

                <section
                    aria-label="Inbox summary"
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
                >
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium text-muted-foreground">
                                Pending Visit Bookings
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="flex items-end justify-between gap-3">
                            <p className="text-3xl font-semibold text-foreground">
                                {summary.pending_visit_bookings}
                            </p>
                            <Link
                                href={visitBookingRoutes.index().url}
                                className="text-sm font-medium text-primary hover:underline"
                            >
                                Review
                            </Link>
                        </CardContent>
                    </Card>
                    {summaryCards.map(({ title, value }) => (
                        <Card
                            key={title}
                            className="border-border bg-popover shadow-none"
                        >
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {title}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-3xl font-semibold text-foreground">
                                    {value}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </section>

                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-4">
                        <div>
                            <CardTitle>Recent inquiries</CardTitle>
                            <p className="mt-1 text-sm text-muted-foreground">
                                The five latest messages from visitors.
                            </p>
                        </div>
                        <Link
                            href={inboxRoutes.index().url}
                            className="text-sm font-medium text-primary hover:underline"
                        >
                            View inbox
                        </Link>
                    </CardHeader>
                    <CardContent className="divide-y divide-border p-0">
                        {latestMessages.map((message) => (
                            <Link
                                key={message.id}
                                href={message.url}
                                className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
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
                                <div className="flex shrink-0 items-center gap-3">
                                    <CommunicationBadge
                                        kind="status"
                                        value={message.status}
                                    />
                                    <time className="text-xs text-muted-foreground">
                                        {message.received_at
                                            ? new Date(
                                                  message.received_at,
                                              ).toLocaleString()
                                            : ''}
                                    </time>
                                </div>
                            </Link>
                        ))}
                        {latestMessages.length === 0 && (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                No visitor messages yet.
                            </p>
                        )}
                    </CardContent>
                </Card>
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
