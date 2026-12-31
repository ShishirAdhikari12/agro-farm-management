import { Badge } from '@/components/ui/badge';

type Props = {
    value: string;
};

const labels: Record<string, string> = {
    pending: 'Pending',
    contacted: 'Contacted',
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

export default function VisitBookingStatusBadge({ value }: Props) {
    const variant =
        value === 'pending'
            ? 'default'
            : value === 'contacted' || value === 'confirmed'
              ? 'secondary'
              : value === 'cancelled'
                ? 'destructive'
                : 'outline';

    return <Badge variant={variant}>{labels[value] ?? value}</Badge>;
}
