import { Link } from '@inertiajs/react';
import NewsCard, { type NewsCardData } from '@/components/public/NewsCard';
import newsRoutes from '@/routes/news';

type Props = {
    posts: NewsCardData[];
};

export default function NewsPreview({ posts }: Props) {
    return (
        <section
            aria-labelledby="latest-news-heading"
            className="scroll-reveal mt-10 md:mt-14"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        From around the farm
                    </p>
                    <h2
                        id="latest-news-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        Latest news
                    </h2>
                </div>
                <Link
                    href={newsRoutes.index().url}
                    className="text-sm font-medium text-primary transition-colors hover:text-primary/75 hover:underline"
                >
                    All news
                </Link>
            </div>

            {posts.length > 0 ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {posts.map((post) => (
                        <NewsCard key={post.id} post={post} />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-border bg-popover p-8 text-center text-sm text-muted-foreground">
                    No news has been published yet. Please check back soon.
                </p>
            )}
        </section>
    );
}
