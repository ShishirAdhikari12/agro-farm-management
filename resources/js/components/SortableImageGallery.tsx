import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import { useRef, useState, type DragEvent, type ReactNode } from 'react';
import ImageUploadStatusBadge from '@/components/ImageUploadStatusBadge';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';

export type SortableImageItem = {
    token: string;
    src: string | null;
    alt: string;
    existingId?: number;
    fallback?: ReactNode;
    status?: 'uploading' | 'processing' | 'ready' | 'error';
    error?: string | null;
};

type Props = {
    items: SortableImageItem[];
    onReorder: (items: SortableImageItem[]) => void;
    onDelete: (imageId: number) => void;
    onRemove?: (token: string) => void;
    onRetry?: (token: string) => void;
    preventPendingRemove?: boolean;
};

export default function SortableImageGallery({
    items,
    onReorder,
    onDelete,
    onRemove,
    onRetry,
    preventPendingRemove = false,
}: Props) {
    const [draggedToken, setDraggedToken] = useState<string | null>(null);
    const draggedTokenRef = useRef<string | null>(null);

    function moveItem(sourceToken: string, destinationToken: string) {
        const sourceIndex = items.findIndex(
            (item) => item.token === sourceToken,
        );
        const destinationIndex = items.findIndex(
            (item) => item.token === destinationToken,
        );

        if (
            sourceIndex === -1 ||
            destinationIndex === -1 ||
            sourceIndex === destinationIndex
        ) {
            return;
        }

        const reorderedItems = [...items];
        const [movedItem] = reorderedItems.splice(sourceIndex, 1);
        reorderedItems.splice(destinationIndex, 0, movedItem);
        onReorder(reorderedItems);
    }

    function moveBy(index: number, offset: number) {
        const source = items[index];
        const destination = items[index + offset];

        if (source && destination) {
            moveItem(source.token, destination.token);
        }
    }

    function handleDragStart(event: DragEvent<HTMLDivElement>, token: string) {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', token);
        draggedTokenRef.current = token;
        setDraggedToken(token);
    }

    function handleDrop(event: DragEvent<HTMLDivElement>, token: string) {
        event.preventDefault();

        const sourceToken =
            event.dataTransfer.getData('text/plain') || draggedTokenRef.current;
        if (sourceToken !== null) {
            moveItem(sourceToken, token);
        }

        draggedTokenRef.current = null;
        setDraggedToken(null);
    }

    return (
        <div
            aria-label="Image order"
            className="flex flex-wrap gap-3"
            role="list"
        >
            {items.map((item, index) => {
                const existingId = item.existingId;
                const canRemoveStaged =
                    onRemove &&
                    (!preventPendingRemove || item.status === 'error');

                return (
                    <div key={item.token} className="flex w-36 flex-col gap-1">
                        <div
                            className={`group relative size-32 cursor-grab rounded-md border-2 active:cursor-grabbing ${
                                item.status === 'error'
                                    ? 'border-destructive ring-2 ring-destructive/30'
                                    : 'border-transparent'
                            } ${draggedToken === item.token ? 'opacity-50' : ''}`}
                            draggable
                            onDragEnd={() => {
                                draggedTokenRef.current = null;
                                setDraggedToken(null);
                            }}
                            onDragOver={(event) => {
                                event.preventDefault();
                                event.dataTransfer.dropEffect = 'move';
                            }}
                            onDragStart={(event) =>
                                handleDragStart(event, item.token)
                            }
                            onDrop={(event) => handleDrop(event, item.token)}
                            role="listitem"
                            title={item.error ?? item.alt}
                        >
                            <Image
                                src={item.src ?? undefined}
                                alt={item.alt}
                                className="size-full rounded-md bg-sidebar-accent"
                                imgProps={{ className: 'object-cover' }}
                                fallback={
                                    item.fallback ?? (
                                        <div className="size-32 rounded-md bg-sidebar-accent" />
                                    )
                                }
                            />
                            <ImageUploadStatusBadge
                                status={item.status}
                                onRetry={
                                    item.status === 'error' && onRetry
                                        ? () => onRetry(item.token)
                                        : undefined
                                }
                            />
                            {index === 0 && (
                                <span className="absolute top-2 right-2 rounded-md bg-popover/90 px-2 py-1 text-xs font-semibold text-popover-foreground shadow-sm">
                                    Primary
                                </span>
                            )}
                            <div className="absolute inset-x-1 bottom-1 flex justify-center gap-1">
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="secondary"
                                    className="size-6 bg-popover/90"
                                    aria-label={`Move ${item.alt} earlier`}
                                    disabled={index === 0}
                                    onClick={() => moveBy(index, -1)}
                                >
                                    <ArrowLeft
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </Button>
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="secondary"
                                    className="size-6 bg-popover/90"
                                    aria-label={`Move ${item.alt} later`}
                                    disabled={index === items.length - 1}
                                    onClick={() => moveBy(index, 1)}
                                >
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </Button>
                            </div>
                            {existingId !== undefined ? (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="destructive"
                                    className="absolute -top-2 -right-2 size-7 rounded-full"
                                    aria-label={`Delete ${item.alt}`}
                                    onClick={() => onDelete(existingId)}
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </Button>
                            ) : canRemoveStaged ? (
                                <Button
                                    type="button"
                                    size="icon"
                                    variant="destructive"
                                    className="absolute -top-2 -right-2 size-7 rounded-full"
                                    aria-label={`Remove ${item.alt}`}
                                    onClick={() => onRemove(item.token)}
                                >
                                    <Trash2
                                        aria-hidden="true"
                                        className="size-3.5"
                                    />
                                </Button>
                            ) : null}
                        </div>
                        {item.error && (
                            <p className="text-xs break-words text-destructive">
                                {item.alt}: {item.error}
                            </p>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
