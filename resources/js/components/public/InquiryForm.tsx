import { useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type Props = {
    sourceType: 'product' | 'livestock';
    sourceName: string;
    submitUrl: string;
};

export default function InquiryForm({
    sourceType,
    sourceName,
    submitUrl,
}: Props) {
    const [open, setOpen] = useState(false);
    const form = useForm({
        name: '',
        phone: '',
        email: '',
        message: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.post(submitUrl, {
            onSuccess: () => {
                form.reset();
                setOpen(false);
            },
        });
    }

    const sourceTitle = sourceType === 'product' ? 'Product' : 'Livestock';

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="mt-5 w-fit">
                    Ask About This {sourceTitle}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Ask about {sourceName}</DialogTitle>
                    <DialogDescription>
                        Share your contact details and question. Your inquiry
                        will be linked to this {sourceType}.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor={`${sourceType}-inquiry-name`}>
                            Name
                        </Label>
                        <Input
                            id={`${sourceType}-inquiry-name`}
                            autoComplete="name"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.name)}
                            required
                        />
                        <InputError message={form.errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`${sourceType}-inquiry-phone`}>
                            Phone Number
                        </Label>
                        <Input
                            id={`${sourceType}-inquiry-phone`}
                            type="tel"
                            autoComplete="tel"
                            value={form.data.phone}
                            onChange={(event) =>
                                form.setData('phone', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.phone)}
                            required
                        />
                        <InputError message={form.errors.phone} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`${sourceType}-inquiry-email`}>
                            Email{' '}
                            <span className="text-muted-foreground">
                                (optional)
                            </span>
                        </Label>
                        <Input
                            id={`${sourceType}-inquiry-email`}
                            type="email"
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(event) =>
                                form.setData('email', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.email)}
                        />
                        <InputError message={form.errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`${sourceType}-inquiry-message`}>
                            Message
                        </Label>
                        <Textarea
                            id={`${sourceType}-inquiry-message`}
                            rows={5}
                            value={form.data.message}
                            onChange={(event) =>
                                form.setData('message', event.target.value)
                            }
                            aria-invalid={Boolean(form.errors.message)}
                            required
                        />
                        <InputError message={form.errors.message} />
                    </div>

                    <div className="flex justify-end">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Sending...' : 'Send Inquiry'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
