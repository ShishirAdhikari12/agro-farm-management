import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = {
    icon: LucideIcon;
    title: string;
    children: ReactNode;
};

export default function ContactInfoCard({
    icon: Icon,
    title,
    children,
}: Props) {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-5 text-card-foreground">
            <Icon
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary"
            />
            <div className="min-w-0">
                <h2 className="font-medium">{title}</h2>
                <div className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {children}
                </div>
            </div>
        </div>
    );
}
