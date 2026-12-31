import { Head } from '@inertiajs/react';
import SiteFavicon from '@/components/site-favicon';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';
import type { CatalogProduct } from '@/components/catalog/types';
import Hero from '@/components/public/sections/Hero';
import type { SiteSetting } from '@/types/site-settings';
import FeaturedProducts from '@/components/public/sections/FeaturedProducts';
import FeaturedLivestocks from '@/components/public/sections/FeaturedLivestocks';
import ContactSection from '@/components/public/sections/ContactSection';
import Testimonials, {
    type TestimonialItem,
} from '@/components/public/sections/Testimonials';

type Props = {
    siteSettings: SiteSetting;
    featuredProducts: CatalogProduct[];
    featuredLivestock: CatalogLivestock[];
    testimonials: TestimonialItem[];
};

export default function Home({
    siteSettings,
    featuredProducts,
    featuredLivestock,
    testimonials,
}: Props) {
    return (
        <>
            <SiteFavicon />

            <Head title="" />

            <main className="bg-background p-4 md:p-8 lg:px-12 lg:py-8">
                {/* hero section  */}
                <Hero siteSettings={siteSettings} />

                <ContactSection siteSettings={siteSettings} />

                {/* featured products section  */}
                {featuredProducts.length > 0 && (
                    <FeaturedProducts featuredProducts={featuredProducts} />
                )}

                {/* featured livestocks section  */}
                {featuredLivestock.length > 0 && (
                    <FeaturedLivestocks
                        featuredLivestocks={featuredLivestock}
                    />
                )}

                {testimonials.length > 0 && (
                    <Testimonials testimonials={testimonials} />
                )}
            </main>
        </>
    );
}
