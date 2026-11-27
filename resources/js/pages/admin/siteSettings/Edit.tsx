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
import { useEffect, useState } from 'react';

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

export default function Edit({ siteSettings }: Props) {
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [faviconPreview, setFaviconPreview] = useState<string | null>(null);
    const [heroImagePreview, setHeroImagePreview] = useState<string | null>(
        null,
    );

    const form = useForm({
        farm_name: siteSettings.farm_name ?? '',
        tagline: siteSettings.tagline ?? '',
        logo: null as File | null,
        favicon: null as File | null,
        use_database_logo: siteSettings.use_database_logo,
        use_database_favicon: siteSettings.use_database_favicon,
        hero_title: siteSettings.hero_title ?? '',
        hero_subtitle: siteSettings.hero_subtitle ?? '',
        hero_image: null as File | null,
        use_database_hero: siteSettings.use_database_hero,
        phone: siteSettings.phone ?? '',
        email: siteSettings.email ?? '',
        website: siteSettings.website ?? '',
        address: siteSettings.address ?? '',
        facebook: siteSettings.facebook ?? '',
        instagram: siteSettings.instagram ?? '',
        youtube: siteSettings.youtube ?? '',
        tiktok: siteSettings.tiktok ?? '',
        whatsapp: siteSettings.whatsapp ?? '',
    });

    useEffect(() => {
        if (!form.data.logo) {
            setLogoPreview(null);
            return;
        }

        const preview = URL.createObjectURL(form.data.logo);
        setLogoPreview(preview);

        return () => URL.revokeObjectURL(preview);
    }, [form.data.logo]);

    useEffect(() => {
        if (!form.data.favicon) {
            setFaviconPreview(null);
            return;
        }

        const preview = URL.createObjectURL(form.data.favicon);
        setFaviconPreview(preview);

        return () => URL.revokeObjectURL(preview);
    }, [form.data.favicon]);

    useEffect(() => {
        if (!form.data.hero_image) {
            setHeroImagePreview(null);
            return;
        }

        const preview = URL.createObjectURL(form.data.hero_image);
        setHeroImagePreview(preview);

        return () => URL.revokeObjectURL(preview);
    }, [form.data.hero_image]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();

        form.put('/admin/site-settings');
    };
    return (
        <>
            <Head title="Site Settings" />

            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-4">
                <Heading
                    title="Site Settings"
                    description="Manage your farm website settings."
                />

                <form onSubmit={submit} className="space-y-6">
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
                            <div className="grid gap-2">
                                <Label htmlFor="logo">Farm Logo</Label>
                                <Input
                                    id="logo"
                                    name="logo"
                                    type="file"
                                    accept="image/*,.svg,image/svg+xml"
                                    onChange={(e) =>
                                        form.setData(
                                            'logo',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <div className="mt-2">
                                    <p className="mb-2 text-sm font-medium">
                                        Current logo
                                    </p>
                                    <Image
                                        src={
                                            logoPreview ??
                                            siteSettings.logo ??
                                            undefined
                                        }
                                        alt="Current farm logo"
                                        className="h-32 w-32 rounded-lg border border-border bg-muted/30"
                                        fallback={
                                            <div className="flex h-32 w-32 items-center justify-center rounded-lg border border-border bg-muted/30 text-sm text-muted-foreground">
                                                No logo
                                            </div>
                                        }
                                        imgProps={{
                                            className:
                                                'h-full w-full object-contain',
                                        }}
                                    />
                                </div>
                                <InputError message={form.errors.logo} />
                                <ImageSourceToggle
                                    image="logo"
                                    useDatabase={form.data.use_database_logo}
                                    onChange={(useDatabase) =>
                                        form.setData(
                                            'use_database_logo',
                                            useDatabase,
                                        )
                                    }
                                />
                                <p className="text-sm text-muted-foreground">
                                    PNG or SVG with a transparent background.
                                    Maximum file size: 2 MB.
                                </p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="favicon">Website Favicon</Label>
                                <Input
                                    id="favicon"
                                    name="favicon"
                                    type="file"
                                    accept="image/*,.ico,.svg,image/svg+xml,image/x-icon"
                                    onChange={(e) =>
                                        form.setData(
                                            'favicon',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <div className="mt-2">
                                    <p className="mb-2 text-sm font-medium">
                                        Current favicon
                                    </p>
                                    <Image
                                        src={
                                            faviconPreview ??
                                            siteSettings.favicon ??
                                            undefined
                                        }
                                        alt="Current website favicon"
                                        className="h-16 w-16 rounded-md border border-border bg-muted/30"
                                        fallback={
                                            <div className="flex h-16 w-16 items-center justify-center rounded-md border border-border bg-muted/30 text-xs text-muted-foreground">
                                                No icon
                                            </div>
                                        }
                                        imgProps={{
                                            className:
                                                'h-full w-full object-contain',
                                        }}
                                    />
                                </div>
                                <InputError message={form.errors.favicon} />
                                <ImageSourceToggle
                                    image="favicon"
                                    useDatabase={form.data.use_database_favicon}
                                    onChange={(useDatabase) =>
                                        form.setData(
                                            'use_database_favicon',
                                            useDatabase,
                                        )
                                    }
                                />
                                <p className="text-sm text-muted-foreground">
                                    SVG, ICO, or another square image for
                                    browser tabs and bookmarks. Maximum file
                                    size: 512 KB.
                                </p>
                            </div>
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

                            <div className="grid gap-2">
                                <Label htmlFor="hero_image">Hero Image</Label>
                                <Input
                                    id="hero_image"
                                    name="hero_image"
                                    type="file"
                                    accept="image/*,.svg,image/svg+xml"
                                    onChange={(e) =>
                                        form.setData(
                                            'hero_image',
                                            e.target.files?.[0] ?? null,
                                        )
                                    }
                                />
                                <div className="mt-2">
                                    <p className="mb-2 text-sm font-medium">
                                        Current hero image
                                    </p>
                                    <Image
                                        src={
                                            heroImagePreview ??
                                            siteSettings.hero_image ??
                                            undefined
                                        }
                                        alt="Current homepage hero"
                                        className="aspect-[16/9] w-full max-w-2xl rounded-lg border border-border bg-muted/30"
                                        fallback={
                                            <div className="flex aspect-[16/9] w-full max-w-2xl items-center justify-center rounded-lg border border-border bg-muted/30 text-sm text-muted-foreground">
                                                No hero image
                                            </div>
                                        }
                                        imgProps={{
                                            className:
                                                'h-full w-full object-cover',
                                        }}
                                    />
                                </div>
                                <InputError message={form.errors.hero_image} />
                                <ImageSourceToggle
                                    image="hero image"
                                    useDatabase={form.data.use_database_hero}
                                    onChange={(useDatabase) =>
                                        form.setData(
                                            'use_database_hero',
                                            useDatabase,
                                        )
                                    }
                                />
                                <p className="text-sm text-muted-foreground">
                                    Recommended landscape image. Maximum file
                                    size: 10 MB. Raster images are optimized;
                                    SVG files are kept in their original format.
                                </p>
                            </div>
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

                    <div className="flex justify-end">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Edit.layout = {
    breadcrumbs: [
        {
            title: 'Site Settings',
            href: siteSettingsRoutes.edit(),
        },
    ],
};
