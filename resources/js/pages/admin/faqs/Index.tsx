import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ActiveStatusBadge from '@/components/admin/ActiveStatusBadge';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import faqRoutes from '@/routes/admin/faqs';

type FaqRow = {
    id: number;
    question: string;
    display_order: number;
    is_active: boolean;
    updated_at: string | null;
};

type Filters = {
    search: string;
    status: string;
};

type Props = {
    faqs: Paginated<FaqRow>;
    filters: Filters;
};

export default function Index({ faqs, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(faqRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function deleteFaq(id: number, question: string) {
        if (window.confirm(`Delete this FAQ?\n\n${question}`)) {
            router.delete(faqRoutes.destroy({ faq: id }).url);
        }
    }

    return (
        <>
            <Head title="FAQs" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="FAQs"
                    description="Manage the questions and answers shown on the public FAQ page."
                />
                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Frequently asked questions</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                FAQs are shown in display order.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href={faqRoutes.create().url}>
                                <Plus aria-hidden="true" />
                                Add FAQ
                            </Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4 px-0">
                        <div className="flex flex-col gap-3 px-4 sm:flex-row sm:px-6">
                            <form
                                onSubmit={submitSearch}
                                className="relative min-w-0 flex-1"
                            >
                                <Search
                                    aria-hidden="true"
                                    className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                />
                                <Input
                                    aria-label="Search FAQ questions"
                                    placeholder="Search questions..."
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
                                <SelectTrigger
                                    aria-label="Filter FAQs by status"
                                    className="w-full sm:w-44"
                                >
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All statuses
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="inactive">
                                        Inactive
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Question</TableHead>
                                        <TableHead>Display order</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Updated</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {faqs.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No FAQs found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        faqs.data.map((faq) => (
                                            <TableRow key={faq.id}>
                                                <TableCell className="max-w-xl">
                                                    <Link
                                                        href={
                                                            faqRoutes.edit({
                                                                faq: faq.id,
                                                            }).url
                                                        }
                                                        className="font-medium hover:text-primary hover:underline"
                                                    >
                                                        {faq.question}
                                                    </Link>
                                                </TableCell>
                                                <TableCell>
                                                    {faq.display_order}
                                                </TableCell>
                                                <TableCell>
                                                    <ActiveStatusBadge
                                                        active={faq.is_active}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {faq.updated_at ?? '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Edit FAQ: ${faq.question}`}
                                                        >
                                                            <Link
                                                                href={
                                                                    faqRoutes.edit(
                                                                        {
                                                                            faq: faq.id,
                                                                        },
                                                                    ).url
                                                                }
                                                            >
                                                                <Pencil
                                                                    aria-hidden="true"
                                                                    className="size-4"
                                                                />
                                                            </Link>
                                                        </Button>
                                                        <Button
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Delete FAQ: ${faq.question}`}
                                                            onClick={() =>
                                                                deleteFaq(
                                                                    faq.id,
                                                                    faq.question,
                                                                )
                                                            }
                                                        >
                                                            <Trash2
                                                                aria-hidden="true"
                                                                className="size-4 text-destructive"
                                                            />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                        <PaginationLinks
                            links={faqs.links}
                            summary={`Showing ${faqs.from ?? 0}–${faqs.to ?? 0} of ${faqs.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'FAQs', href: faqRoutes.index() }],
};
