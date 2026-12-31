import { Link } from '@inertiajs/react';
import { Images } from 'lucide-react';
import galleryRoutes from '@/routes/gallery';

export type GalleryPreviewItem = {
    id: number;
    title: string;
    image_url: string | null;
    thumbnail_url: string | null;
    srcset: string | null;
};

type Props = {
    items: GalleryPreviewItem[];
};

export default function GalleryPreview({ items }: Props) {
    return (
        <section
            aria-labelledby="gallery-preview-heading"
            className="scroll-reveal mt-10 md:mt-14"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        A glimpse of farm life
                    </p>
                    <h2
                        id="gallery-preview-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        From the gallery
                    </h2>
                </div>
                <Link
                    href={galleryRoutes.index().url}
                    className="text-sm font-medium text-primary transition-colors hover:text-primary/75 hover:underline"
                >
                    Explore the gallery
                </Link>
            </div>

            {items.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                    {items.map((item) => (
                        <Link
                            key={item.id}
                            href={galleryRoutes.index().url}
                            aria-label={`View ${item.title} in the farm gallery`}
                            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            {item.thumbnail_url || item.image_url ? (
                                <img
                                    src={
                                        item.thumbnail_url ??
                                        item.image_url ??
                                        ''
                                    }
                                    srcSet={item.srcset ?? undefined}
                                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 16vw"
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <span className="flex size-full items-center justify-center text-muted-foreground">
                                    <Images
                                        aria-hidden="true"
                                        className="size-8"
                                    />
                                </span>
                            )}
                            <span className="absolute inset-x-0 bottom-0 line-clamp-2 bg-gradient-to-t from-black/75 to-transparent px-3 pt-8 pb-3 text-xs font-medium text-white sm:text-sm">
                                {item.title}
                            </span>
                        </Link>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-border bg-popover p-8 text-center text-sm text-muted-foreground">
                    The gallery is being prepared. Please check back soon.
                </p>
            )}
        </section>
    );
}
