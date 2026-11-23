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
                className="h-12 shrink-0 rounded-md"
                imgProps={{ className: 'h-12 rounded-md object-contain' }}
                fallback={
                    <div className="flex size-12 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                        <AppLogoIcon className="size-10 fill-current text-white dark:text-black" />
                    </div>
                }
            />
            {/* <div className="ml-1 grid min-w-0 flex-1 text-left text-sm whitespace-normal">
                <span className="mb-0.5 block min-w-0 leading-snug font-semibold [overflow-wrap:anywhere] whitespace-normal">
                    {farmName}
                </span>
            </div> */}
        </>
    );
}
