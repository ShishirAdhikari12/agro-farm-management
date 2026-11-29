import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';
import Image from '@/components/ui/Image';

export default function AppLogo() {
    const { siteSettings } = usePage().props;
    const { farm_name: farmName, logo } = siteSettings;

    return (
        <div className="flex min-w-0 items-center gap-2">
            <Image
                src={logo ?? undefined}
                alt={`${farmName} logo`}
                className="size-12 shrink-0 rounded-md group-data-[collapsible=icon]:size-8"
                imgProps={{ className: 'size-full rounded-md object-contain' }}
                fallback={
                    <div className="flex size-12 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground group-data-[collapsible=icon]:size-8">
                        <AppLogoIcon className="size-10 fill-current text-white group-data-[collapsible=icon]:size-6 dark:text-black" />
                    </div>
                }
            />
            <div className="min-w-0 flex-1 text-left text-sm whitespace-normal group-data-[collapsible=icon]:hidden">
                <span className="block leading-snug font-semibold [overflow-wrap:anywhere]">
                    {farmName}
                </span>
            </div>
        </div>
    );
}
