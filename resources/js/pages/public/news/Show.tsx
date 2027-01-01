import { Link } from '@inertiajs/react';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import NewsCard, { type NewsCardData } from '@/components/public/NewsCard';
import ShareButton from '@/components/public/ShareButton';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import newsRoutes from '@/routes/news';

type ExternalLinkItem = {
    label: string | null;
    url: string;
};

type NewsArticle = NewsCardData & {
    author_name: string | null;
    external_links: ExternalLinkItem[];
    content_html: string;
};

type Props = {
    post: NewsArticle;
    latestNews: NewsCardData[];
};

export default function Show({ post, latestNews }: Props) {
    return (
        <>
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
                <article className="space-y-8">
                    <div className="space-y-4">
                        <Button asChild variant="outline" size="sm">
                            <Link href={newsRoutes.index().url}>
                                <ArrowLeft aria-hidden="true" />
                                All News
                            </Link>
                        </Button>
                        <Heading
                            title={post.title}
                            description={post.excerpt}
                        />
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                            {post.published_at && (
                                <time dateTime={post.published_at}>
                                    {new Date(
                                        post.published_at,
                                    ).toLocaleDateString()}
                                </time>
                            )}
                            {post.author_name && (
                                <span>By {post.author_name}</span>
                            )}
                            {post.is_pinned && (
                                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                                    Pinned
                                </span>
                            )}
                        </div>
                        <ShareButton title={post.title} text={post.excerpt} />
                    </div>

                    {post.featured_image_url && (
                        <img
                            src={post.featured_image_url}
                            srcSet={post.featured_image_srcset ?? undefined}
                            sizes="(max-width: 768px) 100vw, 800px"
                            alt={post.title}
                            fetchPriority="high"
                            className="max-h-[36rem] w-full rounded-2xl border border-border object-cover"
                        />
                    )}

                    <div
                        className="space-y-4 text-base leading-8 text-foreground/90 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_h1]:my-6 [&_h1]:text-3xl [&_h1]:font-bold [&_h2]:my-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:my-4 [&_h3]:text-xl [&_h3]:font-semibold [&_img]:mx-auto [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_li]:my-1 [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:pl-6"
                        dangerouslySetInnerHTML={{ __html: post.content_html }}
                    />

                    {post.external_links.length > 0 && (
                        <section
                            aria-labelledby="external-links-heading"
                            className="rounded-xl border border-border bg-popover p-5 sm:p-6"
                        >
                            <h2
                                id="external-links-heading"
                                className="text-lg font-semibold"
                            >
                                More Information
                            </h2>
                            <ul className="mt-3 space-y-2">
                                {post.external_links.map((externalLink) => (
                                    <li key={externalLink.url}>
                                        <a
                                            href={externalLink.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                                        >
                                            {externalLink.label ||
                                                externalLink.url}
                                            <ExternalLink
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </article>

                {latestNews.length > 0 && (
                    <section
                        aria-labelledby="latest-news-heading"
                        className="space-y-5 border-t border-border pt-8"
                    >
                        <h2
                            id="latest-news-heading"
                            className="text-xl font-semibold sm:text-2xl"
                        >
                            Latest News
                        </h2>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {latestNews.map((latestPost) => (
                                <NewsCard
                                    key={latestPost.id}
                                    post={latestPost}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </>
    );
}
