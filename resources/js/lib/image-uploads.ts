export type ImageUploadPurpose =
    | 'product'
    | 'livestock'
    | 'news-featured'
    | 'news-content'
    | 'gallery'
    | 'testimonial'
    | 'site-logo'
    | 'site-favicon'
    | 'site-hero';

type UploadStatus = 'processing' | 'ready' | 'failed';

type UploadResponse = {
    id: string;
    status: 'processing';
};

type UploadStatusResponse = {
    id: string;
    status: UploadStatus;
    error: string | null;
    url: string | null;
    attached_image_id: number | null;
};

const SERVER_ERROR_MESSAGE =
    'Image upload is temporarily unavailable. Please try again.';

function firstValidationError(value: unknown): string | null {
    if (
        typeof value !== 'object' ||
        value === null ||
        !('errors' in value) ||
        typeof value.errors !== 'object' ||
        value.errors === null
    ) {
        return null;
    }

    for (const errors of Object.values(value.errors)) {
        if (Array.isArray(errors) && typeof errors[0] === 'string') {
            return errors[0];
        }
    }

    return null;
}

function responseMessage(value: unknown): string | null {
    if (
        typeof value === 'object' &&
        value !== null &&
        'message' in value &&
        typeof value.message === 'string'
    ) {
        return value.message;
    }

    return null;
}

async function responseJson(response: Response): Promise<unknown> {
    try {
        return await response.json();
    } catch {
        return null;
    }
}

function isUploadResponse(value: unknown): value is UploadResponse {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        typeof value.id === 'string' &&
        'status' in value &&
        value.status === 'processing'
    );
}

function isUploadStatusResponse(value: unknown): value is UploadStatusResponse {
    return (
        typeof value === 'object' &&
        value !== null &&
        'id' in value &&
        typeof value.id === 'string' &&
        'status' in value &&
        (value.status === 'processing' ||
            value.status === 'ready' ||
            value.status === 'failed') &&
        'url' in value &&
        (typeof value.url === 'string' || value.url === null) &&
        'attached_image_id' in value &&
        (typeof value.attached_image_id === 'number' ||
            value.attached_image_id === null) &&
        'error' in value &&
        (typeof value.error === 'string' || value.error === null)
    );
}

export async function uploadImage(
    file: File,
    purpose: ImageUploadPurpose,
    onProcessing: () => void,
    targetId?: number,
    signal?: AbortSignal,
): Promise<{
    id: string;
    url: string | null;
    attachedImageId: number | null;
}> {
    const csrfToken = document.querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]',
    )?.content;

    if (!csrfToken) {
        throw new Error(
            'The security token is missing. Refresh the page and try again.',
        );
    }

    const formData = new FormData();
    formData.append('purpose', purpose);
    formData.append('image', file);
    if (targetId !== undefined) {
        formData.append('target_id', String(targetId));
    }

    const uploadResponse = await fetch('/admin/image-uploads', {
        method: 'POST',
        credentials: 'same-origin',
        signal,
        headers: {
            Accept: 'application/json',
            'X-CSRF-TOKEN': csrfToken,
        },
        body: formData,
    });

    if (!uploadResponse.ok) {
        if (uploadResponse.status >= 500) {
            throw new Error(SERVER_ERROR_MESSAGE);
        }

        const body = await responseJson(uploadResponse);
        throw new Error(
            firstValidationError(body) ??
                responseMessage(body) ??
                `Image upload failed (${uploadResponse.status}).`,
        );
    }

    const uploadBody: unknown = await responseJson(uploadResponse);
    if (!isUploadResponse(uploadBody)) {
        throw new Error(
            'The server returned an invalid image upload response.',
        );
    }

    onProcessing();

    let pollingDelay = 750;
    while (true) {
        await new Promise((resolve) =>
            window.setTimeout(resolve, pollingDelay),
        );

        let statusResponse: Response;
        try {
            statusResponse = await fetch(
                `/admin/image-uploads/${encodeURIComponent(uploadBody.id)}`,
                {
                    credentials: 'same-origin',
                    headers: { Accept: 'application/json' },
                    signal,
                },
            );
        } catch (error) {
            if (signal?.aborted) {
                throw error;
            }

            pollingDelay = Math.min(pollingDelay * 1.5, 5000);
            continue;
        }

        if (!statusResponse.ok) {
            if (statusResponse.status >= 500) {
                pollingDelay = Math.min(pollingDelay * 1.5, 5000);
                continue;
            }

            const body = await responseJson(statusResponse);
            throw new Error(
                responseMessage(body) ??
                    `Could not check image processing status (${statusResponse.status}).`,
            );
        }

        const statusBody: unknown = await responseJson(statusResponse);
        if (!isUploadStatusResponse(statusBody)) {
            throw new Error(
                'The server returned an invalid image status response.',
            );
        }

        if (statusBody.status === 'ready') {
            return {
                id: statusBody.id,
                url: statusBody.url,
                attachedImageId: statusBody.attached_image_id,
            };
        }

        if (statusBody.status === 'failed') {
            throw new Error(
                statusBody.error ?? 'Image processing failed. Try again.',
            );
        }

        pollingDelay = Math.min(pollingDelay * 1.5, 5000);
    }
}
