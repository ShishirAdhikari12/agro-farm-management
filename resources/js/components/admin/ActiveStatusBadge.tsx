type Props = {
    active: boolean;
};

export default function ActiveStatusBadge({ active }: Props) {
    return (
        <span
            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                active
                    ? 'border-primary/20 bg-primary/10 text-primary'
                    : 'border-border bg-muted text-muted-foreground'
            }`}
        >
            {active ? 'Active' : 'Inactive'}
        </span>
    );
}
