import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Clock3,
    Mail,
    MessageCircle,
    Phone,
    Trash2,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import VisitBookingStatusBadge from '@/components/admin/VisitBookingStatusBadge';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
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
import visitBookingRoutes from '@/routes/admin/visit-bookings';

type BookingStatus =
    | 'pending'
    | 'contacted'
    | 'confirmed'
    | 'completed'
    | 'cancelled';
type CommunicationChannel = 'phone' | 'whatsapp' | 'email';

type BookingDetail = {
    id: number;
    name: string;
    email: string;
    phone: string;
    preferred_date: string;
    preferred_time: string;
    visitor_count: number;
    purpose: string | null;
    purpose_label: string | null;
    message: string | null;
    status: BookingStatus;
    admin_notes: string | null;
    last_message: string | null;
    last_email: string | null;
    last_email_subject: string | null;
    communication_method: string;
    communication_status: string;
    sent_at: string | null;
    created_at: string;
};

type Props = {
    booking: BookingDetail;
    statuses: Record<BookingStatus, string>;
};

function formatVisitDate(date: string): string {
    return new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
        dateStyle: 'long',
    });
}

function whatsappPhoneNumber(phone: string): string {
    const digits = phone.replace(/\D/g, '');

    if (phone.trim().startsWith('+')) {
        return digits;
    }

    if (digits.startsWith('00')) {
        return digits.slice(2);
    }

    if (digits.length === 10) {
        return `977${digits}`;
    }

    if (digits.length === 11 && digits.startsWith('0')) {
        return `977${digits.slice(1)}`;
    }

    return digits;
}

function phoneHref(phone: string): string {
    return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export default function Show({ booking, statuses }: Props) {
    const [pendingChannel, setPendingChannel] =
        useState<CommunicationChannel | null>(null);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState(false);
    const statusForm = useForm<{ status: BookingStatus }>({
        status: booking.status,
    });
    const notesForm = useForm({
        admin_notes: booking.admin_notes ?? '',
    });
    const communicationForm = useForm<{
        channel: CommunicationChannel;
        message: string;
        email_subject: string;
        email_body: string;
    }>({
        channel: 'whatsapp',
        message: booking.last_message ?? '',
        email_subject: booking.last_email_subject ?? 'Farm visit request',
        email_body: booking.last_email ?? '',
    });
    const deleteForm = useForm({});

    const whatsappNumber = whatsappPhoneNumber(booking.phone);
    const whatsappUrl =
        whatsappNumber && communicationForm.data.message.trim()
            ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(communicationForm.data.message.trim())}`
            : null;
    const emailUrl =
        communicationForm.data.email_subject.trim() &&
        communicationForm.data.email_body.trim()
            ? `mailto:${encodeURIComponent(booking.email)}?subject=${encodeURIComponent(
                  communicationForm.data.email_subject.trim(),
              )}&body=${encodeURIComponent(communicationForm.data.email_body.trim())}`
            : null;

    function openCommunication(channel: CommunicationChannel) {
        communicationForm.setData('channel', channel);
        setPendingChannel(channel);
    }

    function confirmCommunication() {
        if (pendingChannel === null) {
            return;
        }

        communicationForm.patch(
            visitBookingRoutes.communication({
                visitBooking: booking.id,
            }).url,
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (booking.status === 'pending') {
                        statusForm.setData('status', 'contacted');
                    }

                    setPendingChannel(null);
                },
            },
        );
    }

    function saveStatus(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        statusForm.patch(
            visitBookingRoutes.status({ visitBooking: booking.id }).url,
            { preserveScroll: true },
        );
    }

    function saveNotes(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        notesForm.patch(
            visitBookingRoutes.notes({ visitBooking: booking.id }).url,
            { preserveScroll: true },
        );
    }

    function deleteBooking() {
        deleteForm.delete(
            visitBookingRoutes.destroy({ visitBooking: booking.id }).url,
            {
                onSuccess: () => setDeleteConfirmationOpen(false),
            },
        );
    }

    const confirmationTitle =
        pendingChannel === 'phone'
            ? 'Mark as Contacted?'
            : pendingChannel === 'email'
              ? 'Did you send the email?'
              : 'Did you send the WhatsApp message?';

    return (
        <>
            <Head title={`Visit booking: ${booking.name}`} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={`Visit booking #${booking.id}`}
                        description={`Requested ${new Date(booking.created_at).toLocaleString()}`}
                    />
                    <Button asChild variant="outline">
                        <Link href={visitBookingRoutes.index().url}>
                            <ArrowLeft aria-hidden="true" />
                            Back to bookings
                        </Link>
                    </Button>
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(20rem,0.8fr)]">
                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Visitor information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Full name
                                    </p>
                                    <p className="mt-1 font-medium">
                                        {booking.name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Phone
                                    </p>
                                    <a
                                        href={phoneHref(booking.phone)}
                                        className="mt-1 block font-medium hover:text-primary hover:underline"
                                    >
                                        {booking.phone}
                                    </a>
                                </div>
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Email
                                    </p>
                                    <a
                                        href={`mailto:${booking.email}`}
                                        className="mt-1 block font-medium break-all hover:text-primary hover:underline"
                                    >
                                        {booking.email}
                                    </a>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Visit request</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="flex items-start gap-3">
                                        <CalendarDays
                                            aria-hidden="true"
                                            className="mt-0.5 size-5 shrink-0 text-primary"
                                        />
                                        <div>
                                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                                Preferred date
                                            </p>
                                            <p className="mt-1 font-medium">
                                                {formatVisitDate(
                                                    booking.preferred_date,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Clock3
                                            aria-hidden="true"
                                            className="mt-0.5 size-5 shrink-0 text-primary"
                                        />
                                        <div>
                                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                                Preferred time
                                            </p>
                                            <p className="mt-1 font-medium">
                                                {booking.preferred_time}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Users
                                            aria-hidden="true"
                                            className="mt-0.5 size-5 shrink-0 text-primary"
                                        />
                                        <div>
                                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                                Number of visitors
                                            </p>
                                            <p className="mt-1 font-medium">
                                                {booking.visitor_count}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                            Purpose
                                        </p>
                                        <p className="mt-1 font-medium">
                                            {booking.purpose_label ??
                                                'Not specified'}
                                        </p>
                                    </div>
                                </div>
                                {booking.message && (
                                    <div>
                                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                            Visitor message
                                        </p>
                                        <div className="mt-2 rounded-lg border border-border bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap">
                                            {booking.message}
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Respond to visitor</CardTitle>
                                <CardDescription>
                                    Messages open in the visitor&apos;s own
                                    WhatsApp or email app. No message is sent
                                    through the website.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="grid gap-2">
                                    <Label htmlFor="whatsapp_message">
                                        WhatsApp reply
                                    </Label>
                                    <Textarea
                                        id="whatsapp_message"
                                        rows={5}
                                        value={communicationForm.data.message}
                                        onChange={(event) =>
                                            communicationForm.setData(
                                                'message',
                                                event.target.value,
                                            )
                                        }
                                        maxLength={5000}
                                        aria-invalid={Boolean(
                                            communicationForm.errors.message,
                                        )}
                                        placeholder="Write your WhatsApp reply..."
                                    />
                                    <InputError
                                        message={
                                            communicationForm.errors.message
                                        }
                                    />
                                    {whatsappUrl ? (
                                        <Button asChild variant="outline">
                                            <a
                                                href={whatsappUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={() =>
                                                    openCommunication(
                                                        'whatsapp',
                                                    )
                                                }
                                            >
                                                <MessageCircle aria-hidden="true" />
                                                Send WhatsApp
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>
                                            <MessageCircle aria-hidden="true" />
                                            Add a reply to open WhatsApp
                                        </Button>
                                    )}
                                </div>

                                <div className="grid gap-3 border-t border-border pt-5">
                                    <Label htmlFor="email_subject">
                                        Email subject
                                    </Label>
                                    <Input
                                        id="email_subject"
                                        value={
                                            communicationForm.data.email_subject
                                        }
                                        onChange={(event) =>
                                            communicationForm.setData(
                                                'email_subject',
                                                event.target.value,
                                            )
                                        }
                                        maxLength={255}
                                        aria-invalid={Boolean(
                                            communicationForm.errors
                                                .email_subject,
                                        )}
                                    />
                                    <InputError
                                        message={
                                            communicationForm.errors
                                                .email_subject
                                        }
                                    />
                                    <Label htmlFor="email_body">
                                        Email message
                                    </Label>
                                    <Textarea
                                        id="email_body"
                                        rows={5}
                                        value={
                                            communicationForm.data.email_body
                                        }
                                        onChange={(event) =>
                                            communicationForm.setData(
                                                'email_body',
                                                event.target.value,
                                            )
                                        }
                                        maxLength={5000}
                                        aria-invalid={Boolean(
                                            communicationForm.errors.email_body,
                                        )}
                                        placeholder="Write your email..."
                                    />
                                    <InputError
                                        message={
                                            communicationForm.errors.email_body
                                        }
                                    />
                                    {emailUrl ? (
                                        <Button asChild variant="outline">
                                            <a
                                                href={emailUrl}
                                                onClick={() =>
                                                    openCommunication('email')
                                                }
                                            >
                                                <Mail aria-hidden="true" />
                                                Send Email
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>
                                            <Mail aria-hidden="true" />
                                            Add an email message to continue
                                        </Button>
                                    )}
                                </div>

                                <div className="border-t border-border pt-5">
                                    {booking.communication_status ===
                                        'initiated' && booking.sent_at ? (
                                        <p className="mb-3 text-sm text-muted-foreground">
                                            Communication initiated via{' '}
                                            {booking.communication_method} on{' '}
                                            {new Date(
                                                booking.sent_at,
                                            ).toLocaleString()}
                                        </p>
                                    ) : (
                                        <p className="mb-3 text-sm text-muted-foreground">
                                            No communication has been recorded
                                            yet.
                                        </p>
                                    )}
                                    {booking.last_message && (
                                        <div className="mb-3 rounded-lg border border-border bg-background p-3">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Last WhatsApp message
                                            </p>
                                            <p className="mt-1 text-sm whitespace-pre-wrap">
                                                {booking.last_message}
                                            </p>
                                        </div>
                                    )}
                                    {booking.last_email && (
                                        <div className="rounded-lg border border-border bg-background p-3">
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Last email:{' '}
                                                {booking.last_email_subject}
                                            </p>
                                            <p className="mt-1 text-sm whitespace-pre-wrap">
                                                {booking.last_email}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <div className="border-t border-border pt-5">
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="w-full sm:w-auto"
                                    >
                                        <a
                                            href={phoneHref(booking.phone)}
                                            onClick={() =>
                                                openCommunication('phone')
                                            }
                                        >
                                            <Phone aria-hidden="true" />
                                            Call {booking.phone}
                                        </a>
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Booking management</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <VisitBookingStatusBadge
                                    value={booking.status}
                                />
                                <form
                                    onSubmit={saveStatus}
                                    className="space-y-3"
                                >
                                    <div className="grid gap-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={statusForm.data.status}
                                            onValueChange={(value) =>
                                                statusForm.setData(
                                                    'status',
                                                    value as BookingStatus,
                                                )
                                            }
                                        >
                                            <SelectTrigger id="status">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(statuses).map(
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
                                        <InputError
                                            message={statusForm.errors.status}
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        disabled={statusForm.processing}
                                    >
                                        {statusForm.processing
                                            ? 'Saving...'
                                            : 'Update Status'}
                                    </Button>
                                </form>

                                <form
                                    onSubmit={saveNotes}
                                    className="space-y-3 border-t border-border pt-5"
                                >
                                    <div className="grid gap-2">
                                        <Label htmlFor="admin_notes">
                                            Internal admin notes
                                        </Label>
                                        <Textarea
                                            id="admin_notes"
                                            rows={6}
                                            value={notesForm.data.admin_notes}
                                            onChange={(event) =>
                                                notesForm.setData(
                                                    'admin_notes',
                                                    event.target.value,
                                                )
                                            }
                                            maxLength={10000}
                                            aria-invalid={Boolean(
                                                notesForm.errors.admin_notes,
                                            )}
                                            placeholder="Notes are only visible to admins."
                                        />
                                        <InputError
                                            message={
                                                notesForm.errors.admin_notes
                                            }
                                        />
                                    </div>
                                    <Button
                                        type="submit"
                                        variant="outline"
                                        disabled={notesForm.processing}
                                    >
                                        {notesForm.processing
                                            ? 'Saving...'
                                            : 'Save Notes'}
                                    </Button>
                                </form>

                                <div className="border-t border-border pt-5">
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={() =>
                                            setDeleteConfirmationOpen(true)
                                        }
                                        disabled={deleteForm.processing}
                                    >
                                        <Trash2 aria-hidden="true" />
                                        Delete Booking
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            <Dialog
                open={pendingChannel !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingChannel(null);
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{confirmationTitle}</DialogTitle>
                        <DialogDescription>
                            Confirm after you have contacted the visitor. This
                            records the communication attempt and moves a
                            pending booking to Contacted.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setPendingChannel(null)}
                        >
                            Not yet
                        </Button>
                        <Button
                            type="button"
                            disabled={communicationForm.processing}
                            onClick={confirmCommunication}
                        >
                            {communicationForm.processing
                                ? 'Updating...'
                                : 'Yes, record communication'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={deleteConfirmationOpen}
                onOpenChange={setDeleteConfirmationOpen}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete this visit booking?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete the request from the
                            booking list. This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeleteConfirmationOpen(false)}
                        >
                            Keep Booking
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            disabled={deleteForm.processing}
                            onClick={deleteBooking}
                        >
                            {deleteForm.processing
                                ? 'Deleting...'
                                : 'Delete Booking'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Show.layout = {
    breadcrumbs: [
        {
            title: 'Visit Bookings',
            href: visitBookingRoutes.index(),
        },
        {
            title: 'Booking details',
            href: '#',
        },
    ],
};
