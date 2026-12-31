import { PropsWithChildren } from 'react';
import SiteFavicon from '@/components/site-favicon';
import SeoHead from '@/components/public/SeoHead';
import PublicHeader from '@/components/public/PublicHeader';
import PublicFooter from '@/components/public/PublicFooter';

export default function PublicLayout({ children }: PropsWithChildren) {
    return (
        <>
            <SiteFavicon />
            <SeoHead />

            <div className="flex min-h-screen flex-col bg-background">
                <PublicHeader />

                <main className="flex-1">{children}</main>

                <PublicFooter />
            </div>
        </>
    );
}
