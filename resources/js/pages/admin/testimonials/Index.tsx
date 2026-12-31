import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import ActiveStatusBadge from '@/components/admin/ActiveStatusBadge';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import RatingStars from '@/components/testimonials/RatingStars';
import Heading from '@/components/heading';
import Image from '@/components/ui/Image';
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
import testimonialRoutes from '@/routes/admin/testimonials';

type TestimonialRow = {
    id: number;
    customer_name: string;
    location: string | null;
    rating: number;
    display_order: number;
    is_active: boolean;
    photo_url: string | null;
};

type Filters = {
    search: string;
    status: string;
};

type Props = {
    testimonials: Paginated<TestimonialRow>;
    filters: Filters;
};

export default function Index({ testimonials, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(testimonialRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function deleteTestimonial(id: number, name: string) {
        if (window.confirm(`Delete the testimonial from "${name}"?`)) {
            router.delete(testimonialRoutes.destroy({ testimonial: id }).url);
        }
    }

    return (
        <>
            <Head title="Testimonials" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="Testimonials"
                    description="Manage customer reviews shown on your homepage."
                />
                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>Customer testimonials</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Set display order to control the order shown on
                                the homepage.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href={testimonialRoutes.create().url}>
                                <Plus aria-hidden="true" />
                                Add testimonial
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
                                    aria-label="Search testimonials by customer name"
                                    placeholder="Search customer names..."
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
                                    aria-label="Filter testimonials by status"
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
                                        <TableHead>Customer</TableHead>
                                        <TableHead>Rating</TableHead>
                                        <TableHead>Display order</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {testimonials.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No testimonials found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        testimonials.data.map((testimonial) => (
                                            <TableRow key={testimonial.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Image
                                                            src={
                                                                testimonial.photo_url ??
                                                                undefined
                                                            }
                                                            alt=""
                                                            className="size-10 shrink-0 rounded-full border border-border bg-muted"
                                                            fallback={
                                                                <div className="size-10 shrink-0 rounded-full bg-muted" />
                                                            }
                                                            imgProps={{
                                                                className:
                                                                    'size-full rounded-full object-cover',
                                                            }}
                                                        />
                                                        <div className="min-w-0">
                                                            <Link
                                                                href={
                                                                    testimonialRoutes.edit(
                                                                        {
                                                                            testimonial:
                                                                                testimonial.id,
                                                                        },
                                                                    ).url
                                                                }
                                                                className="font-medium hover:text-primary hover:underline"
                                                            >
                                                                {
                                                                    testimonial.customer_name
                                                                }
                                                            </Link>
                                                            {testimonial.location && (
                                                                <p className="text-xs text-muted-foreground">
                                                                    {
                                                                        testimonial.location
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <RatingStars
                                                        rating={
                                                            testimonial.rating
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {testimonial.display_order}
                                                </TableCell>
                                                <TableCell>
                                                    <ActiveStatusBadge
                                                        active={
                                                            testimonial.is_active
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Edit ${testimonial.customer_name}`}
                                                        >
                                                            <Link
                                                                href={
                                                                    testimonialRoutes.edit(
                                                                        {
                                                                            testimonial:
                                                                                testimonial.id,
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
                                                            aria-label={`Delete ${testimonial.customer_name}`}
                                                            onClick={() =>
                                                                deleteTestimonial(
                                                                    testimonial.id,
                                                                    testimonial.customer_name,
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
                            links={testimonials.links}
                            summary={`Showing ${testimonials.from ?? 0}–${testimonials.to ?? 0} of ${testimonials.total}`}
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'Testimonials', href: testimonialRoutes.index() }],
};
