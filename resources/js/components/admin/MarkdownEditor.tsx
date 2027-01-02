import {
    Bold,
    Heading2,
    ImagePlus,
    Italic,
    Link2,
    List,
    ListOrdered,
    Quote,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import contentImageRoutes from '@/routes/admin/news/content-images';
import { uploadImage } from '@/lib/image-uploads';

type Props = {
    value: string;
    onChange: (value: string) => void;
    blogPostId: number | null;
    error?: string;
};

type ImageUploadResponse = {
    url: string;
};

function isImageUploadResponse(value: unknown): value is ImageUploadResponse {
    return (
        typeof value === 'object' &&
        value !== null &&
        'url' in value &&
        typeof value.url === 'string'
    );
}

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

function isSafeUrl(value: string): boolean {
    return /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(value);
}

export default function MarkdownEditor({
    value,
    onChange,
    blogPostId,
    error,
}: Props) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [imageUploadName, setImageUploadName] = useState<string | null>(null);
    const [failedImageFile, setFailedImageFile] = useState<File | null>(null);
    const [imageUploadStatus, setImageUploadStatus] = useState<
        'uploading' | 'processing' | 'ready' | null
    >(null);

    function insertText(text: string) {
        const textarea = textareaRef.current;

        if (!textarea) {
            onChange(`${value}${text}`);

            return;
        }

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const updatedValue = `${value.slice(0, start)}${text}${value.slice(end)}`;

        onChange(updatedValue);
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + text.length,
                start + text.length,
            );
        });
    }

    function wrapSelection(before: string, after = before) {
        const textarea = textareaRef.current;

        if (!textarea) {
            insertText(`${before}text${after}`);

            return;
        }

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selection = value.slice(start, end) || 'text';
        const wrapped = `${before}${selection}${after}`;

        onChange(`${value.slice(0, start)}${wrapped}${value.slice(end)}`);
        requestAnimationFrame(() => {
            textarea.focus();
            textarea.setSelectionRange(
                start + before.length,
                start + before.length + selection.length,
            );
        });
    }

    function prefixCurrentLine(prefix: string) {
        const textarea = textareaRef.current;
        const cursor = textarea?.selectionStart ?? value.length;
        const lineStart = value.lastIndexOf('\n', Math.max(cursor - 1, 0)) + 1;

        onChange(
            `${value.slice(0, lineStart)}${prefix}${value.slice(lineStart)}`,
        );
        requestAnimationFrame(() => {
            textarea?.focus();
            textarea?.setSelectionRange(
                cursor + prefix.length,
                cursor + prefix.length,
            );
        });
    }

    function insertLink() {
        const textarea = textareaRef.current;
        const selectedText = textarea
            ? value.slice(textarea.selectionStart, textarea.selectionEnd)
            : '';
        const label = selectedText || window.prompt('Link text') || 'link';
        const url = window.prompt('Enter an internal path or a web URL');

        if (!url) {
            return;
        }

        if (!isSafeUrl(url)) {
            setFailedImageFile(null);
            setImageError(
                'Use an internal path, email address, phone link, or http(s) URL.',
            );

            return;
        }

        setFailedImageFile(null);
        setImageError(null);
        insertText(`[${label}](${url})`);
    }

    function insertImageUrl() {
        const url = window.prompt('Enter an image URL');

        if (!url) {
            return;
        }

        if (!/^(https?:\/\/|\/(?!\/))/i.test(url)) {
            setFailedImageFile(null);
            setImageError(
                'Use an internal image path or an http(s) image URL.',
            );

            return;
        }

        setFailedImageFile(null);
        const alt = window.prompt('Describe the image for accessibility') || '';
        setImageError(null);
        insertText(`![${alt}](${url})`);
    }

    async function uploadContentImage(file: File) {
        if (!blogPostId) {
            setImageError(
                'Save the post before uploading an image into its content.',
            );

            return;
        }

        const csrfToken = document.querySelector<HTMLMetaElement>(
            'meta[name="csrf-token"]',
        )?.content;

        if (!csrfToken) {
            setImageError(
                'The security token is missing. Refresh the page and try again.',
            );

            return;
        }

        setUploadingImage(true);
        setFailedImageFile(null);
        setImageError(null);
        setImageUploadName(file.name);
        setImageUploadStatus('uploading');

        try {
            const stagedUpload = await uploadImage(file, 'news-content', () => {
                setImageUploadStatus('processing');
            });
            const formData = new FormData();
            formData.append('image_upload_id', stagedUpload.id);

            const response = await fetch(
                contentImageRoutes.store({ blogPost: blogPostId }).url,
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': csrfToken,
                    },
                    body: formData,
                },
            );

            if (response.status === 422) {
                const body: unknown = await response.json();
                setImageError(
                    firstValidationError(body) ??
                        'The image could not be validated.',
                );
                setFailedImageFile(file);

                return;
            }

            if (response.status === 403) {
                const body: unknown = await response.json();
                const message =
                    typeof body === 'object' &&
                    body !== null &&
                    'message' in body &&
                    typeof body.message === 'string'
                        ? body.message
                        : 'Demo accounts cannot upload images or save changes.';

                toast.warning(message);
                setFailedImageFile(file);

                return;
            }

            if (!response.ok) {
                throw new Error(`Image upload failed (${response.status}).`);
            }

            const body: unknown = await response.json();

            if (!isImageUploadResponse(body)) {
                throw new Error(
                    'The server returned an invalid image response.',
                );
            }

            const alt = file.name
                .replace(/\.[^.]+$/, '')
                .replaceAll('[', '')
                .replaceAll(']', '');
            setImageUploadStatus('ready');
            insertText(`![${alt}](${body.url})`);
        } catch (uploadError) {
            const message =
                uploadError instanceof Error
                    ? uploadError.message
                    : 'Image upload failed. Try again.';
            setFailedImageFile(file);
            if (message.includes('Demo accounts are read-only')) {
                toast.warning(message);
            }
            setImageError(message);
            setImageUploadStatus(null);
        } finally {
            setUploadingImage(false);
        }
    }

    return (
        <div className="grid gap-2">
            <div className="flex flex-wrap gap-2 rounded-md border border-border bg-muted/30 p-2">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label="Add heading"
                    onClick={() => prefixCurrentLine('## ')}
                >
                    <Heading2 aria-hidden="true" />
                    Heading
                </Button>
                <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Bold"
                    onClick={() => wrapSelection('**')}
                >
                    <Bold aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Italic"
                    onClick={() => wrapSelection('*')}
                >
                    <Italic aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Bulleted list"
                    onClick={() => prefixCurrentLine('- ')}
                >
                    <List aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Numbered list"
                    onClick={() => prefixCurrentLine('1. ')}
                >
                    <ListOrdered aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-label="Block quote"
                    onClick={() => prefixCurrentLine('> ')}
                >
                    <Quote aria-hidden="true" />
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={insertLink}
                >
                    <Link2 aria-hidden="true" />
                    Link
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={insertImageUrl}
                >
                    <ImagePlus aria-hidden="true" />
                    Image URL
                </Button>
                <div
                    className={`rounded-md border p-1 ${
                        imageError
                            ? 'border-destructive bg-destructive/5'
                            : 'border-transparent'
                    }`}
                >
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => imageInputRef.current?.click()}
                        disabled={!blogPostId || uploadingImage}
                    >
                        <ImagePlus aria-hidden="true" />
                        {uploadingImage
                            ? `${imageUploadStatus === 'processing' ? 'Processing' : 'Uploading'}...`
                            : 'Upload image'}
                    </Button>
                    {imageUploadName && (
                        <p
                            className={`mt-1 max-w-xs text-xs break-all ${
                                imageError
                                    ? 'text-destructive'
                                    : 'text-muted-foreground'
                            }`}
                        >
                            {imageUploadName}
                            {imageUploadStatus && ` — ${imageUploadStatus}`}
                            {imageError && ` — ${imageError}`}
                        </p>
                    )}
                    {failedImageFile && (
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="mt-1 border-destructive text-destructive"
                            onClick={() =>
                                void uploadContentImage(failedImageFile)
                            }
                        >
                            Retry upload
                        </Button>
                    )}
                </div>
                <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    aria-label="Upload an image into the article"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (file) {
                            void uploadContentImage(file);
                        }
                    }}
                />
            </div>
            {!blogPostId && (
                <p className="text-xs text-muted-foreground">
                    Save the post first to upload images into the content. You
                    can still insert an image URL.
                </p>
            )}
            <Textarea
                ref={textareaRef}
                rows={18}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-label="News article content"
                aria-invalid={Boolean(error)}
                className="font-mono text-sm"
                placeholder="Write the article using the toolbar. Separate paragraphs with a blank line."
            />
            <InputError message={error} />
        </div>
    );
}
