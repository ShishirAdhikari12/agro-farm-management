import { Head, Link, useForm } from '@inertiajs/react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import faqRoutes from '@/routes/admin/faqs';

type FaqFormData = {
    id: number;
    question: string;
    answer: string;
    display_order: number;
    is_active: boolean;
};

type Props = {
    faq: FaqFormData | null;
};

export default function Form({ faq }: Props) {
    const form = useForm({
        question: faq?.question ?? '',
        answer: faq?.answer ?? '',
        display_order: faq?.display_order ?? 0,
        is_active: faq?.is_active ?? true,
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (faq) {
            form.put(faqRoutes.update({ faq: faq.id }).url);
        } else {
            form.post(faqRoutes.store().url);
        }
    }

    return (
        <>
            <Head title={faq ? 'Edit FAQ' : 'Add FAQ'} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title={faq ? 'Edit FAQ' : 'Add FAQ'}
                    description="Create a clear question and a helpful answer for visitors."
                />
                <form onSubmit={submit} className="max-w-3xl space-y-6">
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>FAQ details</CardTitle>
                            <CardDescription>
                                Only active FAQs appear on the public page.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="question">Question *</Label>
                                <Input
                                    id="question"
                                    value={form.data.question}
                                    onChange={(event) =>
                                        form.setData(
                                            'question',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.question} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="answer">Answer *</Label>
                                <Textarea
                                    id="answer"
                                    rows={7}
                                    value={form.data.answer}
                                    onChange={(event) =>
                                        form.setData(
                                            'answer',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.answer} />
                            </div>
                            <div className="grid gap-2 sm:max-w-xs">
                                <Label htmlFor="display_order">
                                    Display order *
                                </Label>
                                <Input
                                    id="display_order"
                                    type="number"
                                    min="0"
                                    value={form.data.display_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'display_order',
                                            Number(event.target.value),
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.display_order}
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'is_active',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Active on public FAQ page
                                </Label>
                                <InputError message={form.errors.is_active} />
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild variant="outline">
                            <Link href={faqRoutes.index().url}>Cancel</Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? 'Saving...'
                                : faq
                                  ? 'Save changes'
                                  : 'Create FAQ'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [
        { title: 'FAQs', href: faqRoutes.index() },
        { title: 'Edit', href: '#' },
    ],
};
