import { Badge } from '@/components/ui/badge';

type Props = {
    kind: 'status' | 'source' | 'method';
    value: string;
};

const labels: Record<Props['kind'], Record<string, string>> = {
    status: {
        new: 'New',
        contacted: 'Contacted',
        closed: 'Closed',
    },
    source: {
        contact: 'Contact',
        product: 'Product',
        livestock: 'Livestock',
    },
    method: {
        none: 'None',
        phone: 'Phone',
        whatsapp: 'WhatsApp',
        email: 'Email',
    },
};

export default function CommunicationBadge({ kind, value }: Props) {
    const variant =
        kind === 'status' && value === 'new'
            ? 'default'
            : kind === 'status' && value === 'contacted'
              ? 'secondary'
              : 'outline';

    return <Badge variant={variant}>{labels[kind][value] ?? value}</Badge>;
}
