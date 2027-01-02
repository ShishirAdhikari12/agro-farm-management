import { Button } from '@/components/ui/button';

type Props = {
    status?: 'uploading' | 'processing' | 'ready' | 'error';
    onRetry?: () => void;
};

const labels = {
    uploading: 'Uploading',
    processing: 'Processing',
    ready: 'Uploaded',
    error: 'Failed',
} as const;

const statusClasses = {
    uploading: 'bg-sky-700 text-white',
    processing: 'bg-amber-400 text-amber-950',
    ready: 'bg-emerald-700 text-white',
    error: 'bg-destructive text-destructive-foreground',
} as const;

export default function ImageUploadStatusBadge({ status, onRetry }: Props) {
    if (!status) {
        return null;
    }

    return (
        <div className="absolute top-2 left-2 z-10 flex items-center gap-2">
            <span
                role="status"
                aria-live="polite"
                className={`rounded-md px-3 py-1.5 text-sm font-bold shadow-md ${statusClasses[status]}`}
            >
                {labels[status]}
            </span>
            {status === 'error' && onRetry && (
                <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-8 border border-destructive bg-background px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                    onClick={onRetry}
                >
                    Retry
                </Button>
            )}
        </div>
    );
}
