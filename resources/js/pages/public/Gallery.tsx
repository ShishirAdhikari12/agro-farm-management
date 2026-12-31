import { Head } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Pin } from 'lucide-react';
import { useState } from 'react';
import PaginationLinks from '@/components/catalog/PaginationLinks';
import type { Paginated } from '@/components/catalog/types';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

type GalleryImage = {
    id: number;
    title: string;
    description: string | null;
    category: string;
    source_type: string;
    source_type_label: string;
    source_name: string;
    source_url: string | null;
    is_pinned: boolean;
    pin_order: number | null;
    display_order: number;
    image_url: string | null;
    thumbnail_url: string | null;
    large_url: string | null;
    srcset: string | null;
    related_images?: GalleryImage[];
};

type GalleryImagePage = Paginated<GalleryImage>;

type Props = {
    items: GalleryImagePage;
};

export default function Gallery({ items }: Props) {
    const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(
        null,
    );
    const [viewerItems, setViewerItems] = useState<GalleryImage[]>([]);
    const [relatedImages, setRelatedImages] = useState<GalleryImage[]>([]);

    function openImage(image: GalleryImage) {
        setViewerItems(items.data);
        setSelectedImage(image);
        setRelatedImages(image.related_images ?? []);
    }

    function closeViewer() {
        setSelectedImage(null);
        setViewerItems([]);
        setRelatedImages([]);
    }

    function moveViewer(offset: number) {
        const selectedIndex = viewerItems.findIndex(
            (image) => image.id === selectedImage?.id,
        );
        const nextImage = viewerItems[selectedIndex + offset];

        if (nextImage) {
            setSelectedImage(nextImage);
            setRelatedImages(nextImage.related_images ?? []);
        }
    }

    function openRelatedImage(image: GalleryImage) {
        const sequence = [
            image,
            ...relatedImages.filter((related) => related.id !== image.id),
        ];
        setViewerItems(sequence);
        setSelectedImage(image);
        setRelatedImages(sequence.filter((related) => related.id !== image.id));
    }

    const selectedIndex = viewerItems.findIndex(
        (image) => image.id === selectedImage?.id,
    );

    return (
        <>
            <Head title="Gallery" />
            <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                <Heading
                    title="Farm Gallery"
                    description="A collection of moments, products, livestock, and stories from the farm."
                />

                {items.data.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {items.data.map((image) => (
                            <button
                                key={image.id}
                                type="button"
                                onClick={() => openImage(image)}
                                aria-label={`View ${image.title}`}
                                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            >
                                {image.thumbnail_url && (
                                    <img
                                        src={image.thumbnail_url}
                                        srcSet={image.srcset ?? undefined}
                                        sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
                                        alt={image.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                )}
                                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/75 to-transparent p-3 pt-12 text-left text-sm font-medium text-white">
                                    <span className="line-clamp-2">
                                        {image.title}
                                    </span>
                                    {image.is_pinned && (
                                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-xs">
                                            <Pin
                                                aria-hidden="true"
                                                className="size-3"
                                            />
                                            {image.pin_order}
                                        </span>
                                    )}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <p className="rounded-xl border border-border bg-popover p-8 text-center text-muted-foreground">
                        The gallery is being prepared. Please check back soon.
                    </p>
                )}

                <PaginationLinks
                    links={items.links}
                    summary={
                        items.total === 0
                            ? 'No gallery images'
                            : `Showing ${items.from}–${items.to} of ${items.total} images`
                    }
                />
            </main>

            <Dialog
                open={selectedImage !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        closeViewer();
                    }
                }}
            >
                <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-5xl">
                    {selectedImage && (
                        <>
                            <DialogTitle className="pr-10">
                                {selectedImage.title}
                            </DialogTitle>
                            <DialogDescription>
                                {selectedImage.category}
                            </DialogDescription>
                            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
                                <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-lg bg-muted">
                                    {selectedImage.large_url && (
                                        <img
                                            src={selectedImage.large_url}
                                            srcSet={
                                                selectedImage.srcset ??
                                                undefined
                                            }
                                            sizes="(max-width: 1023px) 100vw, 70vw"
                                            alt={selectedImage.title}
                                            className="max-h-[65vh] w-full object-contain"
                                        />
                                    )}
                                </div>
                                <aside className="flex flex-col gap-4">
                                    <div>
                                        <p className="text-sm font-semibold">
                                            Source
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {selectedImage.source_type_label}
                                            {selectedImage.source_type !==
                                                'upload' && (
                                                <>
                                                    {' → '}
                                                    {selectedImage.source_url ? (
                                                        <a
                                                            href={
                                                                selectedImage.source_url
                                                            }
                                                            className="text-primary underline underline-offset-2"
                                                        >
                                                            {
                                                                selectedImage.source_name
                                                            }
                                                        </a>
                                                    ) : (
                                                        selectedImage.source_name
                                                    )}
                                                </>
                                            )}
                                        </p>
                                    </div>
                                    {selectedImage.description && (
                                        <div>
                                            <p className="text-sm font-semibold">
                                                Description
                                            </p>
                                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                                {selectedImage.description}
                                            </p>
                                        </div>
                                    )}
                                    <div className="mt-auto flex justify-between gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={selectedIndex <= 0}
                                            onClick={() => moveViewer(-1)}
                                        >
                                            <ArrowLeft aria-hidden="true" />
                                            Previous
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={
                                                selectedIndex < 0 ||
                                                selectedIndex >=
                                                    viewerItems.length - 1
                                            }
                                            onClick={() => moveViewer(1)}
                                        >
                                            Next
                                            <ArrowRight aria-hidden="true" />
                                        </Button>
                                    </div>
                                </aside>
                            </div>
                            {relatedImages.length > 0 && (
                                <section
                                    aria-labelledby="related-gallery-images"
                                    className="space-y-3 border-t border-border pt-4"
                                >
                                    <h3
                                        id="related-gallery-images"
                                        className="font-semibold"
                                    >
                                        Related images
                                    </h3>
                                    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                                        {relatedImages.map((related) => (
                                            <button
                                                key={related.id}
                                                type="button"
                                                onClick={() =>
                                                    openRelatedImage(related)
                                                }
                                                aria-label={`View ${related.title}`}
                                                className="aspect-square overflow-hidden rounded-md border border-border bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                                            >
                                                {related.thumbnail_url && (
                                                    <img
                                                        src={
                                                            related.thumbnail_url
                                                        }
                                                        alt={related.title}
                                                        loading="lazy"
                                                        className="size-full object-cover"
                                                    />
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
