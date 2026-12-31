import { router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { cn } from '@/lib/utils';
import searchRoutes from '@/routes/search';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

type Props = {
    className?: string;
    onSearch?: () => void;
};

export default function GlobalSearch({ className, onSearch }: Props) {
    const { url } = usePage();
    const currentQuery =
        new URLSearchParams(url.split('?')[1] ?? '').get('q') ?? '';
    const [query, setQuery] = useState(currentQuery);

    useEffect(() => {
        setQuery(currentQuery);
    }, [currentQuery]);

    function submitSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        router.get(
            searchRoutes.index().url,
            { q: query.trim() },
            {
                preserveScroll: true,
                onSuccess: () => onSearch?.(),
            },
        );
    }

    return (
        <form
            role="search"
            onSubmit={submitSearch}
            className={cn('w-full min-w-0', className)}
        >
            <div className="relative w-full min-w-0">
                <Input
                    aria-label="Search products, livestock, and news"
                    autoComplete="off"
                    maxLength={100}
                    name="q"
                    placeholder="Search the site..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="h-9 bg-background pr-10"
                />
                <Button
                    type="submit"
                    size="icon"
                    variant="ghost"
                    aria-label="Search"
                    className="absolute top-1/2 right-1 size-7 -translate-y-1/2"
                >
                    <Search aria-hidden="true" />
                </Button>
            </div>
        </form>
    );
}
