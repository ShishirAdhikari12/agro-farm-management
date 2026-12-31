import { Link } from '@inertiajs/react';
import FaqList, { type FaqItem } from '@/components/public/FaqList';
import { faq } from '@/routes';

type Props = {
    faqs: FaqItem[];
};

export default function FaqPreview({ faqs }: Props) {
    return (
        <section
            aria-labelledby="faq-preview-heading"
            className="scroll-reveal mt-10 md:mt-14"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <p className="text-sm font-medium tracking-wide text-primary uppercase">
                        Good to know
                    </p>
                    <h2
                        id="faq-preview-heading"
                        className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                    >
                        Frequently asked questions
                    </h2>
                </div>
                <Link
                    href={faq()}
                    className="text-sm font-medium text-primary transition-colors hover:text-primary/75 hover:underline"
                >
                    All questions
                </Link>
            </div>
            <FaqList
                faqs={faqs}
                emptyMessage="Helpful answers are being prepared. Please check back soon."
            />
        </section>
    );
}
