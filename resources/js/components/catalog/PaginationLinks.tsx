import { Link } from '@inertiajs/react';
import type { PaginationLink as PaginationLinkData } from '@/components/catalog/types';
import { Button } from '@/components/ui/button';

type Props = {
    links: PaginationLinkData[];
    summary: string;
};

export default function PaginationLinks({ links, summary }: Props) {
    return (
        <div className="flex flex-col gap-3 border-t px-4 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>{summary}</p>
            <nav aria-label="Pagination" className="flex items-center gap-1">
                {links.map((link, index) => {
                    const label = link.label
                        .replace('&laquo;', '')
                        .replace('&raquo;', '')
                        .trim();

                    return link.url ? (
                        <Button
                            key={`${link.label}-${index}`}
                            asChild
                            size="sm"
                            variant={link.active ? 'default' : 'outline'}
                        >
                            <Link href={link.url} preserveScroll>
                                {label}
                            </Link>
                        </Button>
                    ) : (
                        <span
                            key={`${link.label}-${index}`}
                            aria-disabled="true"
                            className="px-2 py-1 text-muted-foreground/60"
                        >
                            {label}
                        </span>
                    );
                })}
            </nav>
        </div>
    );
}
