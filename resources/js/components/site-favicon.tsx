import { Head, usePage } from '@inertiajs/react';

export default function SiteFavicon() {
    const { siteSettings } = usePage().props;

    return (
        <Head>
            <link
                rel="icon"
                href={siteSettings.favicon ?? '/favicon.ico'}
                head-key="site-favicon"
            />
            {!siteSettings.favicon && (
                <link
                    rel="icon"
                    href="/favicon.svg"
                    type="image/svg+xml"
                    head-key="site-favicon-svg"
                />
            )}
        </Head>
    );
}
