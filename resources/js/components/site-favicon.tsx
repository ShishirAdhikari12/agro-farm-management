import { Head, usePage } from '@inertiajs/react';

export default function SiteFavicon() {
    const { siteSettings } = usePage().props;

    return (
        <Head>
            {siteSettings.favicon && (
                <link
                    rel="icon"
                    href={siteSettings.favicon}
                    head-key="site-favicon"
                />
            )}
        </Head>
    );
}
