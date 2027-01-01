import { Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

type Props = {
    title: string;
    text?: string;
    url?: string;
    className?: string;
};

export default function ShareButton({ title, text, url, className }: Props) {
    async function sharePage() {
        const shareUrl = new URL(
            url ?? window.location.href,
            window.location.origin,
        ).toString();

        try {
            if (navigator.share) {
                await navigator.share({ title, text, url: shareUrl });

                return;
            }

            if (navigator.clipboard) {
                await navigator.clipboard.writeText(shareUrl);
                toast.success('Link copied to clipboard.');

                return;
            }

            toast.error('Sharing is not available in this browser.');
        } catch (error) {
            if (
                typeof error === 'object' &&
                error !== null &&
                'name' in error &&
                error.name === 'AbortError'
            ) {
                return;
            }

            toast.error('Unable to share this page. Please copy its URL.');
        }
    }

    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            className={className}
            onClick={() => void sharePage()}
        >
            <Share2 aria-hidden="true" />
            Share
        </Button>
    );
}
