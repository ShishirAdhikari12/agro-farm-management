import { usePage } from '@inertiajs/react';

import AppLogoIcon from '@/components/app-logo-icon';
import Image from '@/components/ui/Image';

export default function AppLogo() {
    const { siteSettings } = usePage().props;
    const { farm_name: farmName, logo } = siteSettings;

    return (
        <>
            <Image
                src={logo ?? undefined}
                alt={`${farmName} logo`}
                className="size-8 shrink-0 rounded-md"
                imgProps={{ className: 'size-8 rounded-md object-contain' }}
                fallback={
                    <div className="flex size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                        <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                    </div>
                }
            />
            <div className="ml-1 grid min-w-0 flex-1 whitespace-normal text-left text-sm">
                <span className="mb-0.5 block min-w-0 whitespace-normal leading-snug font-semibold [overflow-wrap:anywhere]">
                    {farmName}
                </span>
            </div>
        </>
    );
}
