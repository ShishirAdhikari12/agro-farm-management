import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Mail, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import CommunicationBadge from '@/components/admin/CommunicationBadge';
import Heading from '@/components/heading';
import Image from '@/components/ui/Image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import inboxRoutes from '@/routes/admin/inbox';

type ReplyChannel = 'phone' | 'whatsapp' | 'email';

type CommunicationDetail = {
    id: number;
    name: string;
    phone: string | null;
    email: string | null;
    subject: string | null;
    message: string;
    source_type: string;
    source_label: string;
    source_url: string | null;
    source_public_url: string | null;
    source_thumbnail: string | null;
    status: 'new' | 'contacted' | 'closed';
    internal_notes: string | null;
    replied_via: string;
    replied_at: string | null;
    received_at: string;
};

type Props = {
    communication: CommunicationDetail;
};

export default function Show({ communication }: Props) {
    const [replyMessage, setReplyMessage] = useState(() => {
        if (!communication.source_public_url) {
            return '';
        }

        const sourceDescription =
            communication.source_type === 'product'
                ? 'More about this product:'
                : communication.source_type === 'livestock'
                  ? 'More about this livestock:'
                  : 'Visit our farm website:';

        return `${sourceDescription}\n${communication.source_public_url}`;
    });
    const [pendingChannel, setPendingChannel] = useState<ReplyChannel | null>(
        null,
    );
    const updateForm = useForm({
        status: communication.status,
        internal_notes: communication.internal_notes ?? '',
    });
    const deleteForm = useForm({});
    const replyForm = useForm<{ replied_via: ReplyChannel }>({
        replied_via: 'phone',
    });
    const whatsappNumber = communication.phone?.replace(/\D/g, '') ?? '';
    const whatsappUrl =
        whatsappNumber && replyMessage.trim()
            ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(replyMessage.trim())}`
            : null;
    const emailUrl =
        communication.email && replyMessage.trim()
            ? `mailto:${encodeURIComponent(communication.email)}?subject=${encodeURIComponent(
                  `Re: ${communication.subject || 'Farm inquiry'}`,
              )}&body=${encodeURIComponent(replyMessage.trim())}`
            : null;

    function saveMessage(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        updateForm.patch(
            inboxRoutes.update({
                communication: communication.id,
            }).url,
        );
    }

    function deleteMessage() {
        if (
            window.confirm('Delete this message? This action cannot be undone.')
        ) {
            deleteForm.delete(
                inboxRoutes.destroy({
                    communication: communication.id,
                }).url,
            );
        }
    }

    function markContacted() {
        if (pendingChannel === null) {
            return;
        }

        replyForm.setData('replied_via', pendingChannel);
        replyForm.patch(
            inboxRoutes.reply({
                communication: communication.id,
            }).url,
            {
                preserveScroll: true,
                onSuccess: () => {
                    updateForm.setData('status', 'contacted');
                    setPendingChannel(null);
                },
            },
        );
    }

    const confirmationText =
        pendingChannel === 'phone'
            ? 'Mark as Contacted?'
            : pendingChannel === 'email'
              ? 'Did you send the email?'
              : 'Did you send the message?';

    return (
        <>
            <Head title={`Inbox: ${communication.name}`} />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={communication.subject || 'Visitor inquiry'}
                        description={`Received ${new Date(communication.received_at).toLocaleString()}`}
                    />
                    <Button asChild variant="outline">
                        <Link href={inboxRoutes.index().url}>
                            <ArrowLeft aria-hidden="true" />
                            Back to Inbox
                        </Link>
                    </Button>
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(20rem,0.8fr)]">
                    <div className="space-y-6">
                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Visitor information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Name
                                    </p>
                                    <p className="mt-1 font-medium">
                                        {communication.name}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Phone
                                    </p>
                                    {communication.phone ? (
                                        <a
                                            href={`tel:${communication.phone}`}
                                            className="mt-1 block font-medium hover:text-primary hover:underline"
                                        >
                                            {communication.phone}
                                        </a>
                                    ) : (
                                        <p className="mt-1 text-muted-foreground">
                                            Not provided
                                        </p>
                                    )}
                                </div>
                                <div className="sm:col-span-2">
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Email
                                    </p>
                                    {communication.email ? (
                                        <a
                                            href={`mailto:${communication.email}`}
                                            className="mt-1 block font-medium break-all hover:text-primary hover:underline"
                                        >
                                            {communication.email}
                                        </a>
                                    ) : (
                                        <p className="mt-1 text-muted-foreground">
                                            Not provided
                                        </p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Inquiry information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-5">
                                <div className="flex items-center gap-3">
                                    <Image
                                        src={
                                            communication.source_thumbnail ??
                                            undefined
                                        }
                                        alt=""
                                        className="size-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted"
                                        fallback={
                                            <div className="size-14 shrink-0 rounded-md border border-border bg-muted" />
                                        }
                                        imgProps={{
                                            className: 'size-full object-cover',
                                        }}
                                    />
                                    <div>
                                        <CommunicationBadge
                                            kind="source"
                                            value={communication.source_type}
                                        />
                                        {communication.source_url ? (
                                            <a
                                                href={communication.source_url}
                                                className="mt-1 block font-medium hover:text-primary hover:underline"
                                            >
                                                {communication.source_label}
                                            </a>
                                        ) : (
                                            <p className="mt-1 font-medium">
                                                {communication.source_label}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Subject
                                    </p>
                                    <p className="mt-1 font-medium">
                                        {communication.subject || 'No subject'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                        Original visitor message
                                    </p>
                                    <div className="mt-2 rounded-lg border border-border bg-background p-4 text-sm leading-relaxed whitespace-pre-wrap">
                                        {communication.message}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border bg-popover shadow-none">
                            <CardHeader>
                                <CardTitle>Reply Message</CardTitle>
                                <p className="text-sm text-muted-foreground">
                                    Write your reply once, then open it in
                                    WhatsApp or the visitor&apos;s email client.
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Textarea
                                    aria-label="Reply message"
                                    rows={6}
                                    value={replyMessage}
                                    onChange={(event) =>
                                        setReplyMessage(event.target.value)
                                    }
                                    placeholder="Write a reply to the visitor..."
                                />
                                <div className="flex flex-wrap gap-3">
                                    {communication.phone ? (
                                        <Button asChild variant="outline">
                                            <a
                                                href={`tel:${communication.phone}`}
                                                onClick={() =>
                                                    setPendingChannel('phone')
                                                }
                                            >
                                                <Phone aria-hidden="true" />
                                                Call
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>
                                            <Phone aria-hidden="true" />
                                            Call
                                        </Button>
                                    )}
                                    {whatsappUrl ? (
                                        <Button asChild variant="outline">
                                            <a
                                                href={whatsappUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                onClick={() =>
                                                    setPendingChannel(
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
                                            Send WhatsApp
                                        </Button>
                                    )}
                                    {emailUrl ? (
                                        <Button asChild variant="outline">
                                            <a
                                                href={emailUrl}
                                                onClick={() =>
                                                    setPendingChannel('email')
                                                }
                                            >
                                                <Mail aria-hidden="true" />
                                                Send Email
                                            </a>
                                        </Button>
                                    ) : (
                                        <Button variant="outline" disabled>
                                            <Mail aria-hidden="true" />
                                            Send Email
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Message management</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <CommunicationBadge
                                    kind="status"
                                    value={communication.status}
                                />
                                <CommunicationBadge
                                    kind="method"
                                    value={communication.replied_via}
                                />
                            </div>
                            {communication.replied_at && (
                                <p className="text-sm text-muted-foreground">
                                    Last contacted{' '}
                                    {new Date(
                                        communication.replied_at,
                                    ).toLocaleString()}
                                </p>
                            )}
                            <form onSubmit={saveMessage} className="space-y-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="status">Status</Label>
                                    <Select
                                        value={updateForm.data.status}
                                        onValueChange={(value) =>
                                            updateForm.setData(
                                                'status',
                                                value as CommunicationDetail['status'],
                                            )
                                        }
                                    >
                                        <SelectTrigger id="status">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="new">
                                                New
                                            </SelectItem>
                                            <SelectItem value="contacted">
                                                Contacted
                                            </SelectItem>
                                            <SelectItem value="closed">
                                                Closed
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={updateForm.errors.status}
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="internal_notes">
                                        Admin Notes
                                    </Label>
                                    <Textarea
                                        id="internal_notes"
                                        rows={5}
                                        value={updateForm.data.internal_notes}
                                        onChange={(event) =>
                                            updateForm.setData(
                                                'internal_notes',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            updateForm.errors.internal_notes,
                                        )}
                                    />
                                    <InputError
                                        message={
                                            updateForm.errors.internal_notes
                                        }
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    disabled={updateForm.processing}
                                >
                                    {updateForm.processing
                                        ? 'Saving...'
                                        : 'Save Changes'}
                                </Button>
                            </form>
                            <div className="border-t border-border pt-5">
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={deleteMessage}
                                    disabled={deleteForm.processing}
                                >
                                    <Trash2 aria-hidden="true" />
                                    {deleteForm.processing
                                        ? 'Deleting...'
                                        : 'Delete Message'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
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
                        <DialogTitle>{confirmationText}</DialogTitle>
                        <DialogDescription>
                            Confirm only after you have contacted the visitor.
                            This updates the inbox status and reply history.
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
                            disabled={replyForm.processing}
                            onClick={markContacted}
                        >
                            {replyForm.processing
                                ? 'Updating...'
                                : 'Yes, mark as contacted'}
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
            title: 'Inbox',
            href: inboxRoutes.index(),
        },
    ],
};
