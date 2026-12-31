import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { home } from '@/routes';
import visitBookingRoutes from '@/routes/visit-bookings';

type Props = {
    purposes: Record<string, string>;
};

function localDateString(date: Date): string {
    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60_000,
    );

    return localDate.toISOString().slice(0, 10);
}

export default function VisitBooking({ purposes }: Props) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        preferred_date: '',
        preferred_time: '',
        visitor_count: 1,
        purpose: '',
        message: '',
    });
    const minimumDate = localDateString(new Date());

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        form.post(visitBookingRoutes.store().url, {
            onSuccess: () => form.reset(),
        });
    }

    return (
        <>
            <Head title="Book a farm visit" />
            <main className="bg-background px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
                <div className="mx-auto max-w-4xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={home()} className="hover:text-foreground">
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-foreground">
                            Book a visit
                        </span>
                    </nav>

                    <div className="mb-7">
                        <Heading
                            title="Book a farm visit"
                            description="Tell us when you would like to visit and what you are interested in. We will contact you to confirm availability."
                        />
                    </div>

                    <Card className="border-border bg-card text-card-foreground shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CalendarDays
                                    aria-hidden="true"
                                    className="size-5 text-primary"
                                />
                                Request a visit
                            </CardTitle>
                            <CardDescription>
                                Your visit is not confirmed until the farm
                                contacts you.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={submit}
                                className="grid gap-5 sm:grid-cols-2"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="name">
                                        Full Name{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="name"
                                        autoComplete="name"
                                        value={form.data.name}
                                        onChange={(event) =>
                                            form.setData(
                                                'name',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(form.errors.name)}
                                        required
                                        maxLength={255}
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="email">
                                        Email Address{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        value={form.data.email}
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.email,
                                        )}
                                        required
                                        maxLength={255}
                                    />
                                    <InputError message={form.errors.email} />
                                </div>

                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="phone">
                                        Phone Number{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        placeholder="+977 98XXXXXXXX"
                                        pattern="^\+?(?=(?:\D*\d){7,15}\D*$)[0-9][0-9\s().-]*$"
                                        title="Enter a valid phone number with 7 to 15 digits."
                                        value={form.data.phone}
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.phone,
                                        )}
                                        required
                                        maxLength={30}
                                    />
                                    <InputError message={form.errors.phone} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="preferred_date">
                                        Preferred Visit Date{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="preferred_date"
                                        type="date"
                                        min={minimumDate}
                                        value={form.data.preferred_date}
                                        onChange={(event) =>
                                            form.setData(
                                                'preferred_date',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.preferred_date,
                                        )}
                                        required
                                    />
                                    <InputError
                                        message={form.errors.preferred_date}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="preferred_time">
                                        Preferred Time{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="preferred_time"
                                        type="time"
                                        value={form.data.preferred_time}
                                        onChange={(event) =>
                                            form.setData(
                                                'preferred_time',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.preferred_time,
                                        )}
                                        required
                                    />
                                    <InputError
                                        message={form.errors.preferred_time}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="visitor_count">
                                        Number of Visitors{' '}
                                        <span aria-hidden="true">*</span>
                                    </Label>
                                    <Input
                                        id="visitor_count"
                                        type="number"
                                        min={1}
                                        max={2147483647}
                                        value={form.data.visitor_count}
                                        onChange={(event) =>
                                            form.setData(
                                                'visitor_count',
                                                Number(event.target.value),
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.visitor_count,
                                        )}
                                        required
                                    />
                                    <InputError
                                        message={form.errors.visitor_count}
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="purpose">
                                        Visit Purpose{' '}
                                        <span className="text-muted-foreground">
                                            (optional)
                                        </span>
                                    </Label>
                                    <Select
                                        value={form.data.purpose || 'none'}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'purpose',
                                                value === 'none' ? '' : value,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="purpose"
                                            aria-invalid={Boolean(
                                                form.errors.purpose,
                                            )}
                                        >
                                            <SelectValue placeholder="Choose a purpose" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Choose a purpose
                                            </SelectItem>
                                            {Object.entries(purposes).map(
                                                ([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.purpose} />
                                </div>

                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="message">
                                        Optional Message
                                    </Label>
                                    <Textarea
                                        id="message"
                                        rows={5}
                                        value={form.data.message}
                                        onChange={(event) =>
                                            form.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.message,
                                        )}
                                        maxLength={5000}
                                    />
                                    <InputError message={form.errors.message} />
                                </div>

                                <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-between">
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="w-full sm:w-auto"
                                    >
                                        <Link href={home()}>
                                            <ArrowLeft aria-hidden="true" />
                                            Back to home
                                        </Link>
                                    </Button>
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                        className="w-full sm:w-auto"
                                    >
                                        {form.processing
                                            ? 'Submitting...'
                                            : 'Request a Visit'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </>
    );
}
