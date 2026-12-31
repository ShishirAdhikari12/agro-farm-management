import { Head, Link, useForm } from '@inertiajs/react';
import {
    Facebook,
    Globe,
    Instagram,
    Clock3,
    Mail,
    MapPin,
    MessageCircle,
    Music2,
    Phone,
    Youtube,
    type LucideIcon,
} from 'lucide-react';
import type { FormEvent } from 'react';
import ContactInfoCard from '@/components/public/ContactInfoCard';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { SiteSetting } from '@/types/site-settings';
import { contact, home } from '@/routes';

type Props = {
    siteSettings: Pick<
        SiteSetting,
        | 'farm_name'
        | 'phone'
        | 'email'
        | 'website'
        | 'address'
        | 'business_hours'
        | 'map_embed_url'
        | 'facebook'
        | 'instagram'
        | 'youtube'
        | 'tiktok'
        | 'whatsapp'
    >;
};

type SocialLink = {
    title: string;
    href: string;
    icon: LucideIcon;
};

export default function Contact({ siteSettings }: Props) {
    const form = useForm({
        name: '',
        phone: '',
        email: '',
        subject: '',
        message: '',
    });

    const socialLinks = [
        siteSettings.facebook
            ? {
                  title: 'Facebook',
                  href: siteSettings.facebook,
                  icon: Facebook,
              }
            : null,
        siteSettings.instagram
            ? {
                  title: 'Instagram',
                  href: siteSettings.instagram,
                  icon: Instagram,
              }
            : null,
        siteSettings.youtube
            ? {
                  title: 'YouTube',
                  href: siteSettings.youtube,
                  icon: Youtube,
              }
            : null,
        siteSettings.tiktok
            ? {
                  title: 'TikTok',
                  href: siteSettings.tiktok,
                  icon: Music2,
              }
            : null,
        siteSettings.whatsapp && siteSettings.whatsapp.replace(/\D/g, '')
            ? {
                  title: 'WhatsApp',
                  href: `https://wa.me/${siteSettings.whatsapp.replace(/\D/g, '')}`,
                  icon: MessageCircle,
              }
            : null,
    ].filter((link): link is SocialLink => link !== null);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post(contact().url, {
            onSuccess: () => form.reset(),
        });
    };

    return (
        <>
            <Head title="Contact us" />

            <main className="bg-background px-4 py-8 sm:px-8 lg:px-12 lg:py-12">
                <div className="mx-auto max-w-7xl">
                    <nav
                        aria-label="Breadcrumb"
                        className="mb-6 flex items-center gap-2 text-sm text-muted-foreground"
                    >
                        <Link href={home()} className="hover:text-foreground">
                            Home
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span aria-current="page" className="text-foreground">
                            Contact
                        </span>
                    </nav>

                    <header>
                        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
                            Get in touch
                        </p>
                        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                            Contact {siteSettings.farm_name}
                        </h1>
                        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                            Have a question about our farm, products, or visits?
                            We would be glad to hear from you.
                        </p>
                    </header>

                    <section
                        aria-label="Contact information"
                        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                        {siteSettings.address && (
                            <ContactInfoCard icon={MapPin} title="Address">
                                <p className="whitespace-pre-line">
                                    {siteSettings.address}
                                </p>
                            </ContactInfoCard>
                        )}
                        {siteSettings.phone && (
                            <ContactInfoCard icon={Phone} title="Phone">
                                <a
                                    href={`tel:${siteSettings.phone}`}
                                    className="hover:text-foreground hover:underline"
                                >
                                    {siteSettings.phone}
                                </a>
                            </ContactInfoCard>
                        )}
                        {siteSettings.email && (
                            <ContactInfoCard icon={Mail} title="Email">
                                <a
                                    href={`mailto:${siteSettings.email}`}
                                    className="break-all hover:text-foreground hover:underline"
                                >
                                    {siteSettings.email}
                                </a>
                            </ContactInfoCard>
                        )}
                        {siteSettings.website && (
                            <ContactInfoCard icon={Globe} title="Website">
                                <a
                                    href={siteSettings.website}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="break-all hover:text-foreground hover:underline"
                                >
                                    {siteSettings.website}
                                </a>
                            </ContactInfoCard>
                        )}
                        {siteSettings.business_hours && (
                            <ContactInfoCard
                                icon={Clock3}
                                title="Business Hours"
                            >
                                <p className="whitespace-pre-line">
                                    {siteSettings.business_hours}
                                </p>
                            </ContactInfoCard>
                        )}
                    </section>

                    {socialLinks.length > 0 && (
                        <section
                            aria-labelledby="contact-social-heading"
                            className="mt-10"
                        >
                            <h2
                                id="contact-social-heading"
                                className="text-xl font-semibold text-foreground"
                            >
                                Follow us
                            </h2>
                            <div className="mt-4 flex flex-wrap gap-3">
                                {socialLinks.map(
                                    ({ title, href, icon: Icon }) => (
                                        <a
                                            key={title}
                                            href={href}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                        >
                                            <Icon
                                                aria-hidden="true"
                                                className="size-4 text-primary"
                                            />
                                            {title}
                                        </a>
                                    ),
                                )}
                            </div>
                        </section>
                    )}

                    <section
                        aria-label="Farm location and contact form"
                        className="mt-10 grid items-start gap-8 lg:grid-cols-2"
                    >
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-xl font-semibold text-foreground">
                                    Find us
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Visit our farm or use the map to plan your
                                    route.
                                </p>
                            </div>
                            {siteSettings.map_embed_url ? (
                                <iframe
                                    title={`${siteSettings.farm_name} location on Google Maps`}
                                    src={siteSettings.map_embed_url}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                    className="aspect-[16/10] w-full rounded-xl border border-border bg-muted"
                                />
                            ) : (
                                <div className="flex aspect-[16/10] items-center justify-center rounded-xl border border-dashed border-border bg-muted px-6 text-center text-sm text-muted-foreground">
                                    The farm location map will appear here once
                                    it has been added in site settings.
                                </div>
                            )}
                        </div>

                        <section
                            aria-labelledby="contact-form-heading"
                            className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-7"
                        >
                            <h2
                                id="contact-form-heading"
                                className="text-xl font-semibold"
                            >
                                Send us a message
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                We will get back to you as soon as we can.
                            </p>

                            <form
                                onSubmit={submit}
                                className="mt-6 grid gap-5 sm:grid-cols-2"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="name">Name</Label>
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
                                    />
                                    <InputError message={form.errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="phone">Phone</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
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
                                    />
                                    <InputError message={form.errors.phone} />
                                </div>

                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="email">
                                        Email{' '}
                                        <span className="text-muted-foreground">
                                            (optional)
                                        </span>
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
                                    />
                                    <InputError message={form.errors.email} />
                                </div>

                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input
                                        id="subject"
                                        value={form.data.subject}
                                        onChange={(event) =>
                                            form.setData(
                                                'subject',
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={Boolean(
                                            form.errors.subject,
                                        )}
                                        required
                                    />
                                    <InputError message={form.errors.subject} />
                                </div>

                                <div className="grid gap-2 sm:col-span-2">
                                    <Label htmlFor="message">Message</Label>
                                    <Textarea
                                        id="message"
                                        rows={6}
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
                                        required
                                    />
                                    <InputError message={form.errors.message} />
                                </div>

                                <div className="sm:col-span-2">
                                    <Button
                                        type="submit"
                                        disabled={form.processing}
                                    >
                                        {form.processing
                                            ? 'Sending...'
                                            : 'Send Message'}
                                    </Button>
                                </div>
                            </form>
                        </section>
                    </section>
                </div>
            </main>
        </>
    );
}
