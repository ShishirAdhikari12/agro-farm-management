import { Head } from '@inertiajs/react';
import NewsCard, { type NewsCardData } from '@/components/public/NewsCard';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';

type Props = {
    pinnedPosts: NewsCardData[];
    posts: Paginated<NewsCardData>;
};

export default function Index({ pinnedPosts, posts }: Props) {
    return (
        <>
            <Head title="Latest News" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                <Heading
                    title="Latest News"
                    description="Updates, announcements, and stories from our farm."
                />

                {pinnedPosts.length > 0 && (
                    <section
                        aria-labelledby="pinned-news-heading"
                        className="space-y-5"
                    >
                        <h2
                            id="pinned-news-heading"
                            className="text-xl font-semibold sm:text-2xl"
                        >
                            Pinned News
                        </h2>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {pinnedPosts.map((post) => (
                                <NewsCard key={post.id} post={post} />
                            ))}
                        </div>
                    </section>
                )}

                <section
                    aria-labelledby="all-news-heading"
                    className="space-y-5"
                >
                    <h2
                        id="all-news-heading"
                        className="text-xl font-semibold sm:text-2xl"
                    >
                        All News
                    </h2>
                    {posts.data.length > 0 ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {posts.data.map((post) => (
                                <NewsCard key={post.id} post={post} />
                            ))}
                        </div>
                    ) : (
                        <p className="rounded-xl border border-border bg-popover p-6 text-sm text-muted-foreground">
                            {pinnedPosts.length > 0
                                ? 'There are no other news posts yet.'
                                : 'There are no published news posts yet.'}
                        </p>
                    )}
                    <PaginationLinks
                        links={posts.links}
                        summary={
                            posts.total === 0
                                ? 'No news posts'
                                : `Showing ${posts.from}–${posts.to} of ${posts.total} news posts`
                        }
                    />
                </section>
            </main>
        </>
    );
}
