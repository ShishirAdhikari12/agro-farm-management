import { ChevronDown } from 'lucide-react';

export type FaqItem = {
    id: number;
    question: string;
    answer: string;
};

type Props = {
    faqs: FaqItem[];
    emptyMessage?: string;
};

export default function FaqList({
    faqs,
    emptyMessage = 'There are no frequently asked questions yet.',
}: Props) {
    if (faqs.length === 0) {
        return (
            <p className="rounded-xl border border-border bg-popover p-6 text-sm text-muted-foreground">
                {emptyMessage}
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {faqs.map((faq) => (
                <details
                    key={faq.id}
                    className="group rounded-xl border border-border bg-popover transition-colors hover:border-primary/40"
                >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 font-medium marker:hidden sm:p-5">
                        <span>{faq.question}</span>
                        <ChevronDown
                            aria-hidden="true"
                            className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                        />
                    </summary>
                    <div className="border-t border-border px-4 py-4 text-sm leading-relaxed whitespace-pre-line text-muted-foreground sm:px-5">
                        {faq.answer}
                    </div>
                </details>
            ))}
        </div>
    );
}
