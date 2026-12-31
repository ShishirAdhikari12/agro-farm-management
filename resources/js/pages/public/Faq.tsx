import { Head } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import Heading from '@/components/heading';

type FaqItem = {
    id: number;
    question: string;
    answer: string;
};

type Props = {
    faqs: FaqItem[];
};

export default function Faq({ faqs }: Props) {
    return (
        <>
            <Head title="Frequently Asked Questions" />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-12">
                <Heading
                    title="Frequently Asked Questions"
                    description="Helpful answers about our farm, products, and livestock."
                />

                {faqs.length > 0 ? (
                    <div className="space-y-3">
                        {faqs.map((faq) => (
                            <details
                                key={faq.id}
                                className="group rounded-xl border border-border bg-popover"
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
                ) : (
                    <p className="rounded-xl border border-border bg-popover p-6 text-sm text-muted-foreground">
                        There are no frequently asked questions yet.
                    </p>
                )}
            </main>
        </>
    );
}
