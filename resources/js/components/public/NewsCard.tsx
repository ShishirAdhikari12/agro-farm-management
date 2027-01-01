import { Link } from '@inertiajs/react';
import { Pin } from 'lucide-react';
import newsRoutes from '@/routes/news';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import ShareButton from '@/components/public/ShareButton';

export type NewsCardData = {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    published_at: string | null;
    is_pinned: boolean;
    featured_image_url: string | null;
    featured_image_srcset: string | null;
};

type Props = {
    post: NewsCardData;
};

export default function NewsCard({ post }: Props) {
    const href = newsRoutes.show({
        blogPost: { slug: post.slug },
    }).url;

    return (
        <Card className="flex h-full flex-col overflow-hidden border-border bg-popover shadow-none">
            <Link
                href={href}
                className="block aspect-[16/10] overflow-hidden bg-muted"
                aria-label={`Read ${post.title}`}
            >
                {post.featured_image_url && (
                    <img
                        src={post.featured_image_url}
                        srcSet={post.featured_image_srcset ?? undefined}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="size-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                    />
                )}
            </Link>
            <CardContent className="flex flex-1 flex-col items-start gap-3 p-5">
                <div className="flex w-full items-center justify-between gap-3">
                    {post.published_at ? (
                        <time
                            dateTime={post.published_at}
                            className="text-xs text-muted-foreground"
                        >
                            {new Date(post.published_at).toLocaleDateString()}
                        </time>
                    ) : (
                        <span />
                    )}
                    {post.is_pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                            <Pin aria-hidden="true" className="size-3" />
                            Pinned
                        </span>
                    )}
                </div>
                <h2 className="text-lg leading-snug font-semibold">
                    <Link
                        href={href}
                        className="hover:text-primary hover:underline"
                    >
                        {post.title}
                    </Link>
                </h2>
                <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {post.excerpt}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                    <Button asChild variant="link" className="h-auto px-0">
                        <Link href={href}>Read More</Link>
                    </Button>
                    <ShareButton
                        title={post.title}
                        text={post.excerpt}
                        url={href}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
