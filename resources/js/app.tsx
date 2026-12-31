import { createInertiaApp } from '@inertiajs/react';
import { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import PublicLayout from '@/layouts/public-layout';

const AppLayout = lazy(() => import('@/layouts/app-layout'));
const AuthLayout = lazy(() => import('@/layouts/auth-layout'));
const SettingsLayout = lazy(() => import('@/layouts/settings/layout'));

// const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

const appRoot = document.getElementById('app');

if (!appRoot) {
    throw new Error('The Inertia app root element was not found.');
}

if (appRoot.dataset.inertiaBootstrapped !== 'true') {
    appRoot.dataset.inertiaBootstrapped = 'true';

    void createInertiaApp({
        title: (title, page) => {
            const farmName = (page.props.siteSettings as { farm_name: string })
                .farm_name;
            const seoSuffix = ` | ${farmName}`;

            if (!title || title === farmName) {
                return farmName;
            }

            if (
                title?.endsWith(seoSuffix) ||
                title?.startsWith(`${farmName} |`)
            ) {
                return title;
            }

            return `${title} - ${farmName}`;
        },

        layout: (name) => {
            switch (true) {
                case name.startsWith('auth/'):
                    return AuthLayout;

                case name.startsWith('settings/'):
                    return [AppLayout, SettingsLayout];

                case name.startsWith('admin/'):
                    return AppLayout;

                case name.startsWith('public/'):
                    return PublicLayout;

                default:
                    return null;
            }
        },
        strictMode: true,
        withApp(app) {
            return (
                <TooltipProvider delayDuration={0}>
                    <Suspense fallback={null}>{app}</Suspense>
                    <Toaster />
                </TooltipProvider>
            );
        },
        progress: {
            color: '#4B5563',
        },
    });

    // This will set light / dark mode on load...
    initializeTheme();
}
