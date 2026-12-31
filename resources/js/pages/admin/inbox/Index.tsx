import { Head, Link, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';
import CommunicationBadge from '@/components/admin/CommunicationBadge';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import Image from '@/components/ui/Image';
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
import inboxRoutes from '@/routes/admin/inbox';

type MessageRow = {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    source_type: string;
    source_label: string;
    source_url: string | null;
    source_thumbnail: string | null;
    subject: string | null;
    status: string;
    replied_via: string;
    received_at: string;
};

type Filters = {
    search: string;
    status: string;
    source: string;
    replied_via: string;
    from: string;
    to: string;
};

type Props = {
    messages: Paginated<MessageRow>;
    filters: Filters;
};

export default function Index({ messages, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(inboxRoutes.index().url, query, {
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
            <Head title="Inbox" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Inbox"
                    description="Review and respond to visitor messages and inquiries."
                />

                <Card className="border-border bg-popover shadow-none">
                    <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
                        <form
                            onSubmit={submitSearch}
                            className="relative min-w-0"
                        >
                            <Search
                                aria-hidden="true"
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                aria-label="Search inbox"
                                placeholder="Search name, phone, email, source..."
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
                            <SelectTrigger aria-label="Filter by status">
                                <SelectValue placeholder="All statuses" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">
                                    All statuses
                                </SelectItem>
                                <SelectItem value="new">New</SelectItem>
                                <SelectItem value="contacted">
                                    Contacted
                                </SelectItem>
                                <SelectItem value="closed">Closed</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.source || 'all'}
                            onValueChange={(value) =>
                                visitFilters({
                                    source: value === 'all' ? '' : value,
                                })
                            }
                        >
                            <SelectTrigger aria-label="Filter by source">
                                <SelectValue placeholder="All sources" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All sources</SelectItem>
                                <SelectItem value="contact">Contact</SelectItem>
                                <SelectItem value="product">Product</SelectItem>
                                <SelectItem value="livestock">
                                    Livestock
                                </SelectItem>
                            </SelectContent>
                        </Select>

                        <Select
                            value={filters.replied_via || 'all'}
                            onValueChange={(value) =>
                                visitFilters({
                                    replied_via: value === 'all' ? '' : value,
                                })
                            }
                        >
                            <SelectTrigger aria-label="Filter by communication method">
                                <SelectValue placeholder="All methods" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All methods</SelectItem>
                                <SelectItem value="none">None</SelectItem>
                                <SelectItem value="phone">Phone</SelectItem>
                                <SelectItem value="whatsapp">
                                    WhatsApp
                                </SelectItem>
                                <SelectItem value="email">Email</SelectItem>
                            </SelectContent>
                        </Select>

                        <Input
                            aria-label="Received on or after"
                            type="date"
                            value={filters.from}
                            onChange={(event) =>
                                visitFilters({ from: event.target.value })
                            }
                        />
                        <Input
                            aria-label="Received on or before"
                            type="date"
                            value={filters.to}
                            onChange={(event) =>
                                visitFilters({ to: event.target.value })
                            }
                        />
                    </CardContent>
                </Card>

                <Card className="border-border bg-popover shadow-none">
                    <CardContent className="space-y-0 p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Visitor</TableHead>
                                    <TableHead>Phone / Email</TableHead>
                                    <TableHead>Source</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Received</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {messages.data.map((message) => (
                                    <TableRow key={message.id}>
                                        <TableCell>
                                            <Link
                                                href={
                                                    inboxRoutes.show({
                                                        communication:
                                                            message.id,
                                                    }).url
                                                }
                                                className="font-medium text-foreground hover:text-primary hover:underline"
                                            >
                                                {message.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                {message.phone ||
                                                    'Not provided'}
                                            </div>
                                            {message.email && (
                                                <div className="max-w-48 truncate text-xs text-muted-foreground">
                                                    {message.email}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex min-w-44 items-center gap-3">
                                                <Image
                                                    src={
                                                        message.source_thumbnail ??
                                                        undefined
                                                    }
                                                    alt=""
                                                    className="size-10 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                                                    fallback={
                                                        <div className="size-10 shrink-0 rounded-md border border-border bg-muted" />
                                                    }
                                                    imgProps={{
                                                        className:
                                                            'size-full object-cover',
                                                    }}
                                                />
                                                <div className="min-w-0">
                                                    <CommunicationBadge
                                                        kind="source"
                                                        value={
                                                            message.source_type
                                                        }
                                                    />
                                                    {message.source_url ? (
                                                        <Link
                                                            href={
                                                                message.source_url
                                                            }
                                                            className="mt-1 block max-w-48 truncate text-sm font-medium hover:text-primary hover:underline"
                                                        >
                                                            {
                                                                message.source_label
                                                            }
                                                        </Link>
                                                    ) : (
                                                        <span className="mt-1 block max-w-48 truncate text-sm font-medium">
                                                            {
                                                                message.source_label
                                                            }
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                href={
                                                    inboxRoutes.show({
                                                        communication:
                                                            message.id,
                                                    }).url
                                                }
                                                className="block max-w-56 truncate hover:text-primary hover:underline"
                                            >
                                                {message.subject ||
                                                    'No subject'}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <CommunicationBadge
                                                kind="status"
                                                value={message.status}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <CommunicationBadge
                                                kind="method"
                                                value={message.replied_via}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            {new Date(
                                                message.received_at,
                                            ).toLocaleString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {messages.data.length === 0 && (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="h-28 text-center text-muted-foreground"
                                        >
                                            No messages match these filters.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                        <PaginationLinks
                            links={messages.links}
                            summary={
                                messages.total === 0
                                    ? 'No messages'
                                    : `Showing ${messages.from}–${messages.to} of ${messages.total} messages`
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
            title: 'Inbox',
            href: inboxRoutes.index(),
        },
    ],
};
