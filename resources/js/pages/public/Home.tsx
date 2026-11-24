import { Head, usePage } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';
import Hero from '@/components/public/Hero';
import { SiteSetting } from "@/types/site-settings"

type Props = {
    siteSettings: SiteSetting;
};


export default function Home({ siteSettings }: Props) {

    return (
        <>
            <SiteFavicon />

            <Head title="" />

            <main className='p-4 md:p-8 lg:p-12 lg:py-8 bg-background'>
                <Hero siteSettings={siteSettings} />

            </main>
            {/* <Hero />

            <AboutSection />

            <FeaturedProducts />

            <GalleryPreview />

            <Testimonials />

            <ContactCTA /> */}
        </>
    );
}