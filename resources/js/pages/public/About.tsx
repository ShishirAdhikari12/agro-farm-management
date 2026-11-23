import { Head, usePage } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';


type PageProps = {
    auth: {
        user: unknown | null;
    };
};

export default function About() {
    const { siteSettings } = usePage().props;
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <SiteFavicon />

            <Head title="About" />

            {/* <Hero />

            <AboutSection />

            <FeaturedProducts />

            <GalleryPreview />

            <Testimonials />

            <ContactCTA /> */}
        </>
    );
}