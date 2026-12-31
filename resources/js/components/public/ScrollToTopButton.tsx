import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ScrollToTopButton() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        function updateVisibility() {
            setIsVisible(window.scrollY > 320);
        }

        updateVisibility();
        window.addEventListener('scroll', updateVisibility, { passive: true });

        return () => {
            window.removeEventListener('scroll', updateVisibility);
        };
    }, []);

    if (!isVisible) {
        return null;
    }

    return (
        <Button
            type="button"
            size="icon"
            aria-label="Scroll to top"
            title="Scroll to top"
            onClick={() => {
                window.scrollTo({
                    top: 0,
                    behavior: window.matchMedia(
                        '(prefers-reduced-motion: reduce)',
                    ).matches
                        ? 'auto'
                        : 'smooth',
                });
            }}
            className="fixed right-4 bottom-4 z-50 size-12 rounded-full shadow-lg transition-transform duration-200 hover:-translate-y-0.5 sm:right-6 sm:bottom-6"
        >
            <ArrowUp aria-hidden="true" className="size-5" />
        </Button>
    );
}
