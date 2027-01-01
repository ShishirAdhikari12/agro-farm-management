import { Link, usePage } from '@inertiajs/react';
import { Sprout } from 'lucide-react';
import SiteFavicon from '@/components/site-favicon';
import Image from '@/components/ui/Image';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';
import type { SiteSetting } from '@/types/site-settings';

type PageProps = {
    siteSettings: Pick<SiteSetting, 'farm_name' | 'logo'>;
};

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { siteSettings } = usePage<PageProps>().props;

    return (
        <>
            <SiteFavicon />
            <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-3 font-medium"
                            >
                                <Image
                                    src={siteSettings.logo ?? undefined}
                                    alt={`${siteSettings.farm_name} logo`}
                                    className="h-16 w-40"
                                    imgProps={{
                                        className: 'size-full object-contain',
                                    }}
                                    fallback={
                                        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                            <Sprout
                                                aria-hidden="true"
                                                className="size-8"
                                            />
                                        </div>
                                    }
                                />
                                <span className="text-sm font-semibold text-foreground">
                                    {siteSettings.farm_name}
                                </span>
                                <span className="sr-only">{title}</span>
                            </Link>

                            <div className="space-y-2 text-center">
                                <h1 className="text-xl font-medium">{title}</h1>
                                <p className="text-center text-sm text-muted-foreground">
                                    {description}
                                </p>
                            </div>
                        </div>
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
}
