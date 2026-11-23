import { PropsWithChildren } from 'react';
import { Head } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';
import PublicHeader from '@/components/public/PublicHeader';
import PublicFooter from '@/components/public/PublicFooter';

export default function PublicLayout({ children }: PropsWithChildren) {
    return (
        <>
            <SiteFavicon />
            <Head />

            <div className="flex min-h-screen flex-col bg-background">
                <PublicHeader />

                <main className="flex-1">
                    {children}
                </main>

                <PublicFooter />
            </div>
        </>
    );
}