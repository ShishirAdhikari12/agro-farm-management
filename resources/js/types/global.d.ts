import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            siteSettings: {
                farm_name: string;
                logo: string | null;
                favicon: string | null;
                phone: string | null;
                email: string | null;
                website: string | null;
                address: string | null;
                business_hours: string | null;
                map_embed_url: string | null;
                facebook: string | null;
                instagram: string | null;
                youtube: string | null;
                tiktok: string | null;
                whatsapp: string | null;
            };
            auth: Auth;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
