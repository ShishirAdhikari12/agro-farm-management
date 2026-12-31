import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import FaqList, { type FaqItem } from '@/components/public/FaqList';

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

                <FaqList faqs={faqs} />
            </main>
        </>
    );
}
