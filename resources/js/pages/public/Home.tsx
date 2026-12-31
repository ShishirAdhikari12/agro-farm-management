import { Head } from '@inertiajs/react';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';
import type { CatalogProduct } from '@/components/catalog/types';
import type { FaqItem } from '@/components/public/FaqList';
import type { NewsCardData } from '@/components/public/NewsCard';
import ScrollToTopButton from '@/components/public/ScrollToTopButton';
import AboutPreview from '@/components/public/sections/AboutPreview';
import AgroTourismPreview from '@/components/public/sections/AgroTourismPreview';
import Hero from '@/components/public/sections/Hero';
import type { SiteSetting } from '@/types/site-settings';
import FeaturedProducts from '@/components/public/sections/FeaturedProducts';
import FeaturedLivestocks from '@/components/public/sections/FeaturedLivestocks';
import ContactSection from '@/components/public/sections/ContactSection';
import FaqPreview from '@/components/public/sections/FaqPreview';
import GalleryPreview, {
    type GalleryPreviewItem,
} from '@/components/public/sections/GalleryPreview';
import NewsPreview from '@/components/public/sections/NewsPreview';
import Testimonials, {
    type TestimonialItem,
} from '@/components/public/sections/Testimonials';

type Props = {
    siteSettings: SiteSetting;
    featuredProducts: CatalogProduct[];
    featuredLivestock: CatalogLivestock[];
    testimonials: TestimonialItem[];
    latestNews: NewsCardData[];
    galleryPreview: GalleryPreviewItem[];
    faqs: FaqItem[];
};

export default function Home({
    siteSettings,
    featuredProducts,
    featuredLivestock,
    testimonials,
    latestNews,
    galleryPreview,
    faqs,
}: Props) {
    return (
        <>
            <Head title="Home" />

            <div className="mx-auto w-full max-w-7xl bg-background px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
                <Hero siteSettings={siteSettings} />
                <AboutPreview siteSettings={siteSettings} />
                <FeaturedProducts featuredProducts={featuredProducts} />
                <FeaturedLivestocks featuredLivestocks={featuredLivestock} />
                <NewsPreview posts={latestNews} />
                <GalleryPreview items={galleryPreview} />
                <AgroTourismPreview />
                <Testimonials testimonials={testimonials} />
                <FaqPreview faqs={faqs} />
                <div className="scroll-reveal">
                    <ContactSection siteSettings={siteSettings} />
                </div>
            </div>
            <ScrollToTopButton />
        </>
    );
}
