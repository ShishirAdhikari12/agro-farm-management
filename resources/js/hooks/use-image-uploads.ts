import { useEffect, useRef, useState } from 'react';
import { uploadImage, type ImageUploadPurpose } from '@/lib/image-uploads';

export type ImageUploadItem = {
    key: string;
    file: File;
    previewUrl: string;
    processedUrl: string | null;
    uploadId: string | null;
    attachedImageId: number | null;
    status: 'uploading' | 'processing' | 'ready' | 'error';
    error: string | null;
};

export function useImageUploads(
    purpose: ImageUploadPurpose,
    targetId?: number,
) {
    const [items, setItems] = useState<ImageUploadItem[]>([]);
    const previewUrls = useRef(new Set<string>());
    const uploadRequests = useRef(new Map<string, AbortController>());

    useEffect(
        () => () => {
            uploadRequests.current.forEach((controller) => controller.abort());
            uploadRequests.current.clear();
            previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
            previewUrls.current.clear();
        },
        [],
    );

    function updateItem(key: string, update: Partial<ImageUploadItem>) {
        setItems((current) =>
            current.map((item) =>
                item.key === key ? { ...item, ...update } : item,
            ),
        );
    }

    function startUpload(item: ImageUploadItem) {
        uploadRequests.current.get(item.key)?.abort();
        const controller = new AbortController();
        uploadRequests.current.set(item.key, controller);

        updateItem(item.key, {
            status: 'uploading',
            error: null,
            uploadId: null,
            processedUrl: null,
        });

        void uploadImage(
            item.file,
            purpose,
            () => updateItem(item.key, { status: 'processing' }),
            targetId,
            controller.signal,
        )
            .then(({ id, url, attachedImageId }) => {
                updateItem(item.key, {
                    uploadId: id,
                    processedUrl: url,
                    attachedImageId,
                    status: 'ready',
                });
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) {
                    return;
                }

                updateItem(item.key, {
                    status: 'error',
                    error:
                        error instanceof Error
                            ? error.message
                            : 'Image upload failed. Try again.',
                });
            })
            .finally(() => {
                if (uploadRequests.current.get(item.key) === controller) {
                    uploadRequests.current.delete(item.key);
                }
            });
    }

    function addFiles(files: File[]): string[] {
        const newItems = files.map((file): ImageUploadItem => {
            const previewUrl = URL.createObjectURL(file);
            previewUrls.current.add(previewUrl);

            return {
                key: crypto.randomUUID(),
                file,
                previewUrl,
                processedUrl: null,
                uploadId: null,
                attachedImageId: null,
                status: 'uploading',
                error: null,
            };
        });

        setItems((current) => [...current, ...newItems]);

        newItems.forEach((item) => {
            startUpload(item);
        });

        return newItems.map((item) => item.key);
    }

    function retry(key: string) {
        const item = items.find((candidate) => candidate.key === key);
        if (item?.status === 'error') {
            startUpload(item);
        }
    }

    function removeItem(key: string) {
        uploadRequests.current.get(key)?.abort();
        uploadRequests.current.delete(key);
        setItems((current) => {
            const item = current.find((candidate) => candidate.key === key);
            if (item) {
                URL.revokeObjectURL(item.previewUrl);
                previewUrls.current.delete(item.previewUrl);
            }

            return current.filter((candidate) => candidate.key !== key);
        });
    }

    function clear() {
        uploadRequests.current.forEach((controller) => controller.abort());
        uploadRequests.current.clear();
        items.forEach((item) => {
            URL.revokeObjectURL(item.previewUrl);
            previewUrls.current.delete(item.previewUrl);
        });
        setItems([]);
    }

    function replace(file: File | null) {
        clear();

        return file ? addFiles([file])[0] : null;
    }

    return {
        items,
        addFiles,
        removeItem,
        clear,
        replace,
        retry,
        hasPending: items.some(
            (item) =>
                item.status === 'uploading' || item.status === 'processing',
        ),
        hasErrors: items.some((item) => item.status === 'error'),
        readyIds: items.flatMap((item) =>
            item.status === 'ready' &&
            item.uploadId &&
            item.attachedImageId === null
                ? [item.uploadId]
                : [],
        ),
    };
}
