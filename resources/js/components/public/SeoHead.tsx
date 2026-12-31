import { Head, usePage } from '@inertiajs/react';

type SeoMetadata = {
    title: string;
    description: string;
    keywords: string;
    canonical_url: string;
    image_url: string;
    og_type: string;
    structured_data: Record<string, unknown>[];
};

type PageProps = {
    seo: SeoMetadata;
    siteSettings: {
        farm_name: string;
    };
};

function safeJson(value: Record<string, unknown>): string {
    return JSON.stringify(value).replace(/</g, '\\u003c');
}

export default function SeoHead() {
    const { seo, siteSettings } = usePage<PageProps>().props;

    return (
        <Head title={seo.title}>
            <meta
                head-key="description"
                name="description"
                content={seo.description}
            />
            <meta head-key="keywords" name="keywords" content={seo.keywords} />
            <link
                head-key="canonical"
                rel="canonical"
                href={seo.canonical_url}
            />
            <meta head-key="og-title" property="og:title" content={seo.title} />
            <meta
                head-key="og-description"
                property="og:description"
                content={seo.description}
            />
            <meta head-key="og-type" property="og:type" content={seo.og_type} />
            <meta
                head-key="og-url"
                property="og:url"
                content={seo.canonical_url}
            />
            <meta
                head-key="og-site-name"
                property="og:site_name"
                content={siteSettings.farm_name}
            />
            <meta
                head-key="og-image"
                property="og:image"
                content={seo.image_url}
            />
            <meta
                head-key="twitter-card"
                name="twitter:card"
                content="summary_large_image"
            />
            <meta
                head-key="twitter-title"
                name="twitter:title"
                content={seo.title}
            />
            <meta
                head-key="twitter-description"
                name="twitter:description"
                content={seo.description}
            />
            <meta
                head-key="twitter-image"
                name="twitter:image"
                content={seo.image_url}
            />
            {seo.structured_data.map((schema, index) => (
                <script
                    key={`seo-schema-${index}`}
                    head-key={`seo-schema-${index}`}
                    type="application/ld+json"
                >
                    {safeJson(schema)}
                </script>
            ))}
        </Head>
    );
}
