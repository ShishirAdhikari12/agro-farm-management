import { Head, Link, router } from '@inertiajs/react';
import { Newspaper, Pencil, Pin, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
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
import blogPostRoutes from '@/routes/admin/news';

type PostRow = {
    id: number;
    title: string;
    slug: string;
    status: 'draft' | 'published';
    published_at: string | null;
    is_pinned: boolean;
    featured_image_url: string | null;
};

type Filters = {
    search: string;
    status: string;
    pinned: string;
};

type Props = {
    posts: Paginated<PostRow>;
    filters: Filters;
};

export default function Index({ posts, filters }: Props) {
    const [search, setSearch] = useState(filters.search);

    function visitFilters(next: Partial<Filters>) {
        const values = { ...filters, ...next };
        const query = Object.fromEntries(
            Object.entries(values).filter(([, value]) => value !== ''),
        );

        router.get(blogPostRoutes.index().url, query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

    function submitSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        visitFilters({ search });
    }

    function deletePost(id: number, title: string) {
        if (window.confirm(`Delete "${title}"? This cannot be undone.`)) {
            router.delete(blogPostRoutes.destroy({ blogPost: id }).url);
        }
    }

    return (
        <>
            <Head title="News" />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title="News"
                    description="Create and publish updates, announcements, and articles."
                />
                <Card className="border-border bg-popover shadow-none">
                    <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <CardTitle>News posts</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Drafts are private. Pin up to three important
                                published articles.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href={blogPostRoutes.create().url}>
                                <Plus aria-hidden="true" />
                                Create post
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
                                    aria-label="Search news title and content"
                                    placeholder="Search title or content..."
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
                                    aria-label="Filter news by status"
                                    className="w-full sm:w-40"
                                >
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All statuses
                                    </SelectItem>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="published">
                                        Published
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={filters.pinned || 'all'}
                                onValueChange={(value) =>
                                    visitFilters({
                                        pinned: value === 'all' ? '' : value,
                                    })
                                }
                            >
                                <SelectTrigger
                                    aria-label="Filter news by pinned status"
                                    className="w-full sm:w-40"
                                >
                                    <SelectValue placeholder="All posts" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">
                                        All posts
                                    </SelectItem>
                                    <SelectItem value="1">Pinned</SelectItem>
                                    <SelectItem value="0">
                                        Not pinned
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Article</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Pinned</TableHead>
                                        <TableHead>Published date</TableHead>
                                        <TableHead className="w-24 text-right">
                                            Actions
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {posts.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={5}
                                                className="h-28 text-center text-muted-foreground"
                                            >
                                                No news posts found.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        posts.data.map((post) => (
                                            <TableRow key={post.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <Image
                                                            src={
                                                                post.featured_image_url ??
                                                                undefined
                                                            }
                                                            alt=""
                                                            className="size-12 shrink-0 rounded-md border border-border bg-muted"
                                                            fallback={
                                                                <div className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border bg-muted">
                                                                    <Newspaper
                                                                        aria-hidden="true"
                                                                        className="size-5 text-muted-foreground"
                                                                    />
                                                                </div>
                                                            }
                                                            imgProps={{
                                                                className:
                                                                    'size-full rounded-md object-cover',
                                                            }}
                                                        />
                                                        <div className="min-w-0">
                                                            <Link
                                                                href={
                                                                    blogPostRoutes.edit(
                                                                        {
                                                                            blogPost:
                                                                                post.id,
                                                                        },
                                                                    ).url
                                                                }
                                                                className="font-medium hover:text-primary hover:underline"
                                                            >
                                                                {post.title}
                                                            </Link>
                                                            <p className="max-w-72 truncate text-xs text-muted-foreground">
                                                                /news/
                                                                {post.slug}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span
                                                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                                                            post.status ===
                                                            'published'
                                                                ? 'border-primary/20 bg-primary/10 text-primary'
                                                                : 'border-border bg-muted text-muted-foreground'
                                                        }`}
                                                    >
                                                        {post.status ===
                                                        'published'
                                                            ? 'Published'
                                                            : 'Draft'}
                                                    </span>
                                                </TableCell>
                                                <TableCell>
                                                    {post.is_pinned ? (
                                                        <span className="inline-flex items-center gap-1 text-sm text-primary">
                                                            <Pin
                                                                aria-hidden="true"
                                                                className="size-4"
                                                            />
                                                            Pinned
                                                        </span>
                                                    ) : (
                                                        '—'
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {post.published_at
                                                        ? new Date(
                                                              post.published_at,
                                                          ).toLocaleDateString()
                                                        : '—'}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            asChild
                                                            size="icon"
                                                            variant="ghost"
                                                            aria-label={`Edit ${post.title}`}
                                                        >
                                                            <Link
                                                                href={
                                                                    blogPostRoutes.edit(
                                                                        {
                                                                            blogPost:
                                                                                post.id,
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
                                                            aria-label={`Delete ${post.title}`}
                                                            onClick={() =>
                                                                deletePost(
                                                                    post.id,
                                                                    post.title,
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
                            links={posts.links}
                            summary={
                                posts.total === 0
                                    ? 'No posts'
                                    : `Showing ${posts.from}–${posts.to} of ${posts.total} posts`
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

Index.layout = {
    breadcrumbs: [{ title: 'News', href: blogPostRoutes.index() }],
};
