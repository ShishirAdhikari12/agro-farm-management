import { Head, Link, router } from '@inertiajs/react';
import { CalendarDays, Search, Users } from 'lucide-react';
import { useState } from 'react';
import VisitBookingStatusBadge from '@/components/admin/VisitBookingStatusBadge';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import visitBookingRoutes from '@/routes/admin/visit-bookings';

type BookingRow = {
    id: number;
    name: string;
    email: string;
    phone: string;
    preferred_date: string;
    preferred_time: string;
    visitor_count: number;
    purpose_label: string | null;
    status: string;
    created_at: string;
};

type Filters = {
    search: string;
    status: string;
};

type Props = {
    bookings: Paginated<BookingRow>;
    filters: Filters;
    statuses: Record<string, string>;
};

function formatVisitDate(date: string): string {
    return new Date(`${date}T12:00:00`).toLocaleDateString();
}

function preferredVisit(booking: BookingRow): string {
    return `${formatVisitDate(booking.preferred_date)} at ${booking.preferred_time}`;
}

function phoneHref(phone: string): string {
    return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export default function Index({ bookings, filters, statuses }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(visitBookingRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    return (
        <>
            <Head title="Visit bookings" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Visit Bookings"
                    description="Review farm visit requests, respond to visitors, and manage booking status."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardContent className="grid gap-3 p-4 sm:grid-cols-2">
                        <form
                            onSubmit={submitSearch}
                            className="relative min-w-0"
                        >
                            <Search
                                aria-hidden="true"
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                aria-label="Search visit bookings"
                                placeholder="Search name, phone, or email..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                className="pl-9"
                            />
                        </form>

                        <Select
                            value={filters.status || 'all'}
                            onValueChange={(value) =>
                                visitFilters({
                                    status: value === 'all' ? '' : value,
                                })
                            }
                        >
                            <SelectTrigger aria-label="Filter bookings by status">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All statuses
                                </SelectItem>
                                {Object.entries(statuses).map(
                                    ([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ),
                                )}
                            </SelectContent>
                        </Select>
                    </CardContent>
                </Card>

                <Card className="border-border bg-popover shadow-none">
                    <CardContent className="space-y-0 p-0">
                        <div className="hidden overflow-x-auto md:block">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Visitor</TableHead>
                                        <TableHead>Phone / Email</TableHead>
                                        <TableHead>Preferred visit</TableHead>
                                        <TableHead>Visitors</TableHead>
                                        <TableHead>Purpose</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Received</TableHead>
                                        <TableHead>
                                            <span className="sr-only">
                                                Details
                                            </span>
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {bookings.data.map((booking) => (
                                        <TableRow key={booking.id}>
                                            <TableCell>
                                                <Link
                                                    href={
                                                        visitBookingRoutes.show(
                                                            {
                                                                visitBooking:
                                                                    booking.id,
                                                            },
                                                        ).url
                                                    }
                                                    className="font-medium text-foreground hover:text-primary hover:underline"
                                                >
                                                    {booking.name}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                <a
                                                    href={phoneHref(
                                                        booking.phone,
                                                    )}
                                                    className="block hover:text-primary hover:underline"
                                                >
                                                    {booking.phone}
                                                </a>
                                                <a
                                                    href={`mailto:${booking.email}`}
                                                    className="block max-w-48 truncate text-xs text-muted-foreground hover:text-primary hover:underline"
                                                >
                                                    {booking.email}
                                                </a>
                                            </TableCell>
                                            <TableCell>
                                                {preferredVisit(booking)}
                                            </TableCell>
                                            <TableCell>
                                                {booking.visitor_count}
                                            </TableCell>
                                            <TableCell>
                                                {booking.purpose_label ??
                                                    'Not specified'}
                                            </TableCell>
                                            <TableCell>
                                                <VisitBookingStatusBadge
                                                    value={booking.status}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {new Date(
                                                    booking.created_at,
                                                ).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Link
                                                        href={
                                                            visitBookingRoutes.show(
                                                                {
                                                                    visitBooking:
                                                                        booking.id,
                                                                },
                                                            ).url
                                                        }
                                                    >
                                                        View
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {bookings.data.length === 0 && (
                                        <TableRow>
                                            <TableCell
                                                colSpan={8}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No visit bookings match these
                                                filters.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        <div className="space-y-3 p-4 md:hidden">
                            {bookings.data.map((booking) => (
                                <article
                                    key={booking.id}
                                    className="space-y-4 rounded-lg border border-border bg-background p-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="font-semibold">
                                                {booking.name}
                                            </h2>
                                            <a
                                                href={phoneHref(booking.phone)}
                                                className="mt-1 block text-sm text-muted-foreground hover:text-primary"
                                            >
                                                {booking.phone}
                                            </a>
                                            <a
                                                href={`mailto:${booking.email}`}
                                                className="block text-sm break-all text-muted-foreground hover:text-primary"
                                            >
                                                {booking.email}
                                            </a>
                                        </div>
                                        <VisitBookingStatusBadge
                                            value={booking.status}
                                        />
                                    </div>
                                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                                        <p className="flex items-center gap-2">
                                            <CalendarDays
                                                aria-hidden="true"
                                                className="size-4 shrink-0 text-primary"
                                            />
                                            {preferredVisit(booking)}
                                        </p>
                                        <p className="flex items-center gap-2">
                                            <Users
                                                aria-hidden="true"
                                                className="size-4 shrink-0 text-primary"
                                            />
                                            {booking.visitor_count} visitor(s)
                                        </p>
                                        <p className="text-muted-foreground sm:col-span-2">
                                            {booking.purpose_label ??
                                                'Purpose not specified'}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-border pt-3">
                                        <span className="text-xs text-muted-foreground">
                                            Received{' '}
                                            {new Date(
                                                booking.created_at,
                                            ).toLocaleDateString()}
                                        </span>
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={
                                                    visitBookingRoutes.show({
                                                        visitBooking:
                                                            booking.id,
                                                    }).url
                                                }
                                            >
                                                Review booking
                                            </Link>
                                        </Button>
                                    </div>
                                </article>
                            ))}
                            {bookings.data.length === 0 && (
                                <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                                    No visit bookings match these filters.
                                </p>
                            )}
                        </div>

                        <PaginationLinks
                            links={bookings.links}
                            summary={
                                bookings.total === 0
                                    ? 'No bookings'
                                    : `Showing ${bookings.from}–${bookings.to} of ${bookings.total} bookings`
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Visit Bookings',
            href: visitBookingRoutes.index(),
        },
    ],
};
