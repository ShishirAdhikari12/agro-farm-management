import { Head, useForm } from '@inertiajs/react';
import type { SiteSetting } from '@/types/site-settings';
import siteSettingsRoutes from '@/routes/admin/siteSettingsRoutes';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Image from '@/components/ui/Image';
import { ImagePlus } from 'lucide-react';
import { useRef } from 'react';
import {
    useImageUploads,
    type ImageUploadItem,
} from '@/hooks/use-image-uploads';

type Props = {
    siteSettings: SiteSetting;
};

type ImageSourceToggleProps = {
    image: string;
    useDatabase: boolean;
    onChange: (useDatabase: boolean) => void;
};

function ImageSourceToggle({
    image,
    useDatabase,
    onChange,
}: ImageSourceToggleProps) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div>
                <p className="text-sm font-medium">Image source</p>
                <p className="text-sm text-muted-foreground">
                    Public folder is faster to serve.
                </p>
            </div>
            <div className="flex items-center gap-3">
                <span
                    aria-hidden="true"
                    className="text-sm text-muted-foreground"
                >
                    {useDatabase ? 'Database' : 'Public folder'}
                </span>
                <button
                    type="button"
                    role="switch"
                    aria-checked={useDatabase}
                    aria-label={`Serve ${image} from database`}
                    onClick={() => onChange(!useDatabase)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                        useDatabase ? 'bg-primary' : 'bg-input'
                    }`}
                >
                    <span
                        className={`pointer-events-none block size-5 rounded-full bg-background shadow-lg ring-0 transition-transform ${
                            useDatabase ? 'translate-x-5' : 'translate-x-0'
                        }`}
                    />
                </button>
            </div>
        </div>
    );
}

type ImageUploadFieldProps = {
    id: string;
    label: string;
    image: string;
    accept: string;
    helpText: string;
    file: ImageUploadItem | null;
    preview: string | null;
    currentImage: string | null;
    alt: string;
    previewClassName: string;
    objectFit: 'contain' | 'cover';
    error?: string;
    useDatabase: boolean;
    onFileChange: (file: File | null) => void;
    onRetry: () => void;
    onSourceChange: (useDatabase: boolean) => void;
};

function ImageUploadField({
    id,
    label,
    image,
    accept,
    helpText,
    file,
    preview,
    currentImage,
    alt,
    previewClassName,
    objectFit,
    error,
    useDatabase,
    onFileChange,
    onRetry,
    onSourceChange,
}: ImageUploadFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const previewSource = preview ?? currentImage ?? undefined;

    return (
        <section className="grid gap-5 rounded-xl border border-border bg-muted/30 p-4 md:grid-cols-[14rem_minmax(0,1fr)]">
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-medium">Preview</p>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                        {file
                            ? file.status === 'error'
                                ? 'Upload failed'
                                : file.status === 'ready'
                                  ? 'Ready'
                                  : file.status === 'processing'
                                    ? 'Processing'
                                    : 'Uploading'
                            : currentImage
                              ? 'Current image'
                              : 'No image'}
                    </span>
                </div>
                <Image
                    src={previewSource}
                    alt={alt}
                    className={`mx-auto overflow-hidden rounded-lg border ${
                        file?.status === 'error'
                            ? 'border-destructive ring-2 ring-destructive/30'
                            : 'border-border'
                    } bg-background ${previewClassName}`}
                    fallback={
                        <div
                            className={`flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-background px-3 text-center text-sm text-muted-foreground ${previewClassName}`}
                        >
                            <ImagePlus
                                aria-hidden="true"
                                className="size-5 shrink-0"
                            />
                            <span>No image uploaded</span>
                        </div>
                    }
                    imgProps={{
                        className: `h-full w-full object-${objectFit}`,
                    }}
                />
            </div>

            <div className="flex min-w-0 flex-col justify-center gap-4">
                <div className="space-y-1">
                    <Label htmlFor={id}>{label}</Label>
                    <p className="text-sm text-muted-foreground">{helpText}</p>
                </div>

                <Input
                    ref={inputRef}
                    id={id}
                    name={id}
                    type="file"
                    accept={accept}
                    aria-invalid={Boolean(error)}
                    className={`cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1 file:font-medium file:text-primary-foreground hover:file:bg-primary/90 ${
                        error
                            ? 'border-destructive focus-visible:ring-destructive/30'
                            : ''
                    }`}
                    onChange={(event) => {
                        onFileChange(event.currentTarget.files?.[0] ?? null);
                        event.currentTarget.value = '';
                    }}
                />

                {file && (
                    <div
                        className={`flex min-w-0 items-center gap-3 rounded-md border bg-background px-3 py-2 ${
                            file.status === 'error'
                                ? 'border-destructive text-destructive'
                                : 'border-border'
                        }`}
                    >
                        <ImagePlus
                            aria-hidden="true"
                            className="size-5 shrink-0 text-primary"
                        />
                        <span className="min-w-0 flex-1 text-sm font-medium break-all">
                            {file.file.name}
                        </span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                onFileChange(null);
                                if (inputRef.current) {
                                    inputRef.current.value = '';
                                }
                            }}
                        >
                            Remove
                        </Button>
                    </div>
                )}

                <InputError message={error} />
                {file && (
                    <p
                        className={`text-xs ${
                            file.status === 'error'
                                ? 'text-destructive'
                                : 'text-muted-foreground'
                        }`}
                    >
                        {file.file.name}: {file.status}
                        {file.error ? ` — ${file.error}` : ''}
                    </p>
                )}
                {file?.status === 'error' && (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="w-fit border-destructive text-destructive"
                        onClick={onRetry}
                    >
                        Retry upload
                    </Button>
                )}

                <ImageSourceToggle
                    image={image}
                    useDatabase={useDatabase}
                    onChange={onSourceChange}
                />
            </div>
        </section>
    );
}

export default function Edit({ siteSettings }: Props) {
    const logoUploads = useImageUploads('site-logo');
    const faviconUploads = useImageUploads('site-favicon');
    const heroUploads = useImageUploads('site-hero');

    const form = useForm({
        farm_name: siteSettings.farm_name ?? '',
        tagline: siteSettings.tagline ?? '',
        logo_upload_id: null as string | null,
        favicon_upload_id: null as string | null,
        use_database_logo: siteSettings.use_database_logo,
        use_database_favicon: siteSettings.use_database_favicon,
        hero_title: siteSettings.hero_title ?? '',
        hero_subtitle: siteSettings.hero_subtitle ?? '',
        hero_image_upload_id: null as string | null,
        use_database_hero: siteSettings.use_database_hero,
        phone: siteSettings.phone ?? '',
        email: siteSettings.email ?? '',
        website: siteSettings.website ?? '',
        address: siteSettings.address ?? '',
        business_hours: siteSettings.business_hours ?? '',
        map_embed_url: siteSettings.map_embed_url ?? '',
        facebook: siteSettings.facebook ?? '',
        instagram: siteSettings.instagram ?? '',
        youtube: siteSettings.youtube ?? '',
        tiktok: siteSettings.tiktok ?? '',
        whatsapp: siteSettings.whatsapp ?? '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (
            logoUploads.hasPending ||
            faviconUploads.hasPending ||
            heroUploads.hasPending ||
            logoUploads.hasErrors ||
            faviconUploads.hasErrors ||
            heroUploads.hasErrors
        ) {
            return;
        }

        form.transform((data) => ({
            ...data,
            logo_upload_id: logoUploads.readyIds[0] ?? null,
            favicon_upload_id: faviconUploads.readyIds[0] ?? null,
            hero_image_upload_id: heroUploads.readyIds[0] ?? null,
        }));
        form.put(siteSettingsRoutes.update().url);
    };
    return (
        <>
            <Head title="Site Settings" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <Heading
                    title="Site Settings"
                    description="Manage your farm website settings."
                />

                <form onSubmit={submit} className="space-y-6 pb-24">
                    {/* General Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>General Information</CardTitle>
                            <CardDescription>
                                Manage your farm's basic identity and public
                                information.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <div className="grid gap-2">
                                <Label htmlFor="farm_name">Farm Name</Label>
                                <Input
                                    id="farm_name"
                                    name="farm_name"
                                    value={form.data.farm_name}
                                    onChange={(e) =>
                                        form.setData(
                                            'farm_name',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.farm_name} />
                                <p className="text-sm text-muted-foreground">
                                    This name appears throughout your website.
                                </p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="tagline">Tagline</Label>
                                <Input
                                    id="tagline"
                                    name="tagline"
                                    value={form.data.tagline}
                                    onChange={(e) =>
                                        form.setData('tagline', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.tagline} />
                                <p className="text-sm text-muted-foreground">
                                    A short phrase that describes your farm.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Branding */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Branding</CardTitle>
                            <CardDescription>
                                Upload your farm's branding assets.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <ImageUploadField
                                id="logo"
                                label="Farm Logo"
                                image="logo"
                                accept="image/*,.svg,image/svg+xml"
                                helpText="PNG, SVG, or another image format. Maximum file size: 2 MB. A transparent background works best."
                                file={logoUploads.items[0] ?? null}
                                preview={
                                    logoUploads.items[0]?.processedUrl ??
                                    logoUploads.items[0]?.previewUrl ??
                                    null
                                }
                                currentImage={siteSettings.logo}
                                alt="Farm logo preview"
                                previewClassName="h-32 w-32"
                                objectFit="contain"
                                error={
                                    form.errors.logo_upload_id ??
                                    logoUploads.items[0]?.error ??
                                    undefined
                                }
                                useDatabase={form.data.use_database_logo}
                                onFileChange={(file) => {
                                    logoUploads.replace(file);
                                    form.clearErrors('logo_upload_id');
                                }}
                                onRetry={() => {
                                    const file = logoUploads.items[0];
                                    if (file) {
                                        logoUploads.retry(file.key);
                                        form.clearErrors('logo_upload_id');
                                    }
                                }}
                                onSourceChange={(useDatabase) =>
                                    form.setData(
                                        'use_database_logo',
                                        useDatabase,
                                    )
                                }
                            />

                            <ImageUploadField
                                id="favicon"
                                label="Website Favicon"
                                image="favicon"
                                accept="image/*,.ico,.svg,image/svg+xml,image/x-icon"
                                helpText="SVG, ICO, or another image for browser tabs and bookmarks. Maximum file size: 512 KB."
                                file={faviconUploads.items[0] ?? null}
                                preview={
                                    faviconUploads.items[0]?.processedUrl ??
                                    faviconUploads.items[0]?.previewUrl ??
                                    null
                                }
                                currentImage={siteSettings.favicon}
                                alt="Website favicon preview"
                                previewClassName="h-16 w-16"
                                objectFit="contain"
                                error={
                                    form.errors.favicon_upload_id ??
                                    faviconUploads.items[0]?.error ??
                                    undefined
                                }
                                useDatabase={form.data.use_database_favicon}
                                onFileChange={(file) => {
                                    faviconUploads.replace(file);
                                    form.clearErrors('favicon_upload_id');
                                }}
                                onRetry={() => {
                                    const file = faviconUploads.items[0];
                                    if (file) {
                                        faviconUploads.retry(file.key);
                                        form.clearErrors('favicon_upload_id');
                                    }
                                }}
                                onSourceChange={(useDatabase) =>
                                    form.setData(
                                        'use_database_favicon',
                                        useDatabase,
                                    )
                                }
                            />
                        </CardContent>
                    </Card>

                    {/* Homepage Hero */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Homepage Hero</CardTitle>
                            <CardDescription>
                                Customize the first section visitors see on your
                                homepage.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <div className="grid gap-2">
                                <Label htmlFor="hero_title">Hero Title</Label>
                                <Input
                                    id="hero_title"
                                    name="hero_title"
                                    placeholder="Fresh Organic Vegetables"
                                    value={form.data.hero_title}
                                    onChange={(e) =>
                                        form.setData(
                                            'hero_title',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.hero_title} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="hero_subtitle">
                                    Hero Subtitle
                                </Label>
                                <Textarea
                                    id="hero_subtitle"
                                    name="hero_subtitle"
                                    placeholder="Locally grown produce delivered with care."
                                    value={form.data.hero_subtitle}
                                    onChange={(e) =>
                                        form.setData(
                                            'hero_subtitle',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={form.errors.hero_subtitle}
                                />
                            </div>

                            <ImageUploadField
                                id="hero_image"
                                label="Hero Image"
                                image="hero image"
                                accept="image/*,.svg,image/svg+xml"
                                helpText="Choose a landscape image. Maximum file size: 10 MB. Raster images are optimized; SVG files are kept in their original format."
                                file={heroUploads.items[0] ?? null}
                                preview={
                                    heroUploads.items[0]?.processedUrl ??
                                    heroUploads.items[0]?.previewUrl ??
                                    null
                                }
                                currentImage={siteSettings.hero_image}
                                alt="Homepage hero image preview"
                                previewClassName="aspect-[16/9] w-full max-w-2xl"
                                objectFit="cover"
                                error={
                                    form.errors.hero_image_upload_id ??
                                    heroUploads.items[0]?.error ??
                                    undefined
                                }
                                useDatabase={form.data.use_database_hero}
                                onFileChange={(file) => {
                                    heroUploads.replace(file);
                                    form.clearErrors('hero_image_upload_id');
                                }}
                                onRetry={() => {
                                    const file = heroUploads.items[0];
                                    if (file) {
                                        heroUploads.retry(file.key);
                                        form.clearErrors(
                                            'hero_image_upload_id',
                                        );
                                    }
                                }}
                                onSourceChange={(useDatabase) =>
                                    form.setData(
                                        'use_database_hero',
                                        useDatabase,
                                    )
                                }
                            />
                        </CardContent>
                    </Card>

                    {/* Contact Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact Information</CardTitle>
                            <CardDescription>
                                Information visitors use to contact your farm.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="grid gap-6 md:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    placeholder="+977 98XXXXXXXX"
                                    value={form.data.phone}
                                    onChange={(e) =>
                                        form.setData('phone', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="hello@sirjanshil.com"
                                    value={form.data.email}
                                    onChange={(e) =>
                                        form.setData('email', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="website">Website</Label>
                                <Input
                                    id="website"
                                    name="website"
                                    placeholder="https://sirjanshil.com"
                                    value={form.data.website}
                                    onChange={(e) =>
                                        form.setData('website', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.website} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="address">Farm Address</Label>
                                <Textarea
                                    id="address"
                                    name="address"
                                    placeholder="Bharatpur, Chitwan, Nepal"
                                    value={form.data.address}
                                    onChange={(e) =>
                                        form.setData('address', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.address} />
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="business_hours">
                                    Business Hours
                                </Label>
                                <Textarea
                                    id="business_hours"
                                    name="business_hours"
                                    placeholder={
                                        'Monday–Friday: 9:00 AM–5:00 PM\nSaturday: 9:00 AM–1:00 PM'
                                    }
                                    value={form.data.business_hours}
                                    onChange={(e) =>
                                        form.setData(
                                            'business_hours',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={form.errors.business_hours}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Use a new line for each day or schedule.
                                </p>
                            </div>

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="map_embed_url">
                                    Google Maps Embed URL
                                </Label>
                                <Input
                                    id="map_embed_url"
                                    name="map_embed_url"
                                    type="url"
                                    placeholder="https://www.google.com/maps/embed?pb=..."
                                    value={form.data.map_embed_url}
                                    onChange={(e) =>
                                        form.setData(
                                            'map_embed_url',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={form.errors.map_embed_url}
                                />
                                <p className="text-sm text-muted-foreground">
                                    In Google Maps, choose Share → Embed a map
                                    and paste the URL from the iframe's src
                                    attribute.
                                </p>
                                {isGoogleMapsEmbedUrl(
                                    form.data.map_embed_url,
                                ) && (
                                    <iframe
                                        title="Google Maps location preview"
                                        src={form.data.map_embed_url}
                                        loading="lazy"
                                        referrerPolicy="no-referrer-when-downgrade"
                                        allowFullScreen
                                        className="mt-2 aspect-[16/7] w-full rounded-lg border border-border"
                                    />
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Social Media */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Social Media</CardTitle>
                            <CardDescription>
                                Add links to your farm's social media profiles.
                            </CardDescription>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            <div className="grid gap-2">
                                <Label htmlFor="facebook">Facebook</Label>
                                <Input
                                    id="facebook"
                                    name="facebook"
                                    placeholder="https://facebook.com/sirjanshil"
                                    value={form.data.facebook}
                                    onChange={(e) =>
                                        form.setData('facebook', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.facebook} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="instagram">Instagram</Label>
                                <Input
                                    id="instagram"
                                    name="instagram"
                                    placeholder="https://instagram.com/sirjanshil"
                                    value={form.data.instagram}
                                    onChange={(e) =>
                                        form.setData(
                                            'instagram',
                                            e.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.instagram} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="youtube">YouTube</Label>
                                <Input
                                    id="youtube"
                                    name="youtube"
                                    placeholder="https://youtube.com/@sirjanshil"
                                    value={form.data.youtube}
                                    onChange={(e) =>
                                        form.setData('youtube', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.youtube} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="tiktok">TikTok</Label>
                                <Input
                                    id="tiktok"
                                    name="tiktok"
                                    placeholder="https://tiktok.com/@sirjanshil"
                                    value={form.data.tiktok}
                                    onChange={(e) =>
                                        form.setData('tiktok', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.tiktok} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="whatsapp">WhatsApp</Label>
                                <Input
                                    id="whatsapp"
                                    name="whatsapp"
                                    placeholder="+977 98XXXXXXXX"
                                    value={form.data.whatsapp}
                                    onChange={(e) =>
                                        form.setData('whatsapp', e.target.value)
                                    }
                                />
                                <InputError message={form.errors.whatsapp} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="fixed right-5 bottom-5 z-50">
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                logoUploads.hasPending ||
                                faviconUploads.hasPending ||
                                heroUploads.hasPending ||
                                logoUploads.hasErrors ||
                                faviconUploads.hasErrors ||
                                heroUploads.hasErrors
                            }
                        >
                            {form.processing
                                ? 'Saving...'
                                : logoUploads.hasPending ||
                                    faviconUploads.hasPending ||
                                    heroUploads.hasPending
                                  ? 'Processing images...'
                                  : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

function isGoogleMapsEmbedUrl(value: string): boolean {
    try {
        const url = new URL(value);

        return (
            url.protocol === 'https:' &&
            (url.hostname === 'google.com' ||
                url.hostname === 'www.google.com') &&
            url.pathname === '/maps/embed'
        );
    } catch {
        return false;
    }
}

Edit.layout = {
    breadcrumbs: [
        {
            title: 'Site Settings',
            href: siteSettingsRoutes.edit(),
        },
    ],
};
