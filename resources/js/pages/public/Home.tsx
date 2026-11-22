import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard } from '@/routes/admin';
import { login, register } from '@/routes';
import SiteFavicon from '@/components/site-favicon';

type PageProps = {
    auth: {
        user: unknown | null;
    };
};

export default function Home() {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <SiteFavicon />

            <Head title="" />

            {/* <Hero />

            <AboutSection />

            <FeaturedProducts />

            <GalleryPreview />

            <Testimonials />

            <ContactCTA /> */}
        </>
    );
}