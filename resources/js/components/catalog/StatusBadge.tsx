import { Badge } from '@/components/ui/badge';

const labels: Record<string, string> = {
    available: 'Available',
    limited: 'Limited',
    unavailable: 'Unavailable',
    draft: 'Draft',
    published: 'Published',
    archived: 'Archived',
};

type Props = {
    status: string;
};

export default function StatusBadge({ status }: Props) {
    return (
        <Badge
            variant={
                status === 'unavailable' || status === 'archived'
                    ? 'outline'
                    : 'secondary'
            }
            className="capitalize"
        >
            {labels[status] ?? status}
        </Badge>
    );
}
