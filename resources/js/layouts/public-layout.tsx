import { PropsWithChildren } from 'react';
import { Head } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';
import Header from '@/components/public/header';
import Footer from '@/components/public/footer';

export default function PublicLayout({ children }: PropsWithChildren) {
    return (
        <>
            <SiteFavicon />
            <Head />

            <div className="flex min-h-screen flex-col bg-background">
                <Header />

                <main className="flex-1">
                    {children}
                </main>

                <Footer />
            </div>
        </>
    );
}