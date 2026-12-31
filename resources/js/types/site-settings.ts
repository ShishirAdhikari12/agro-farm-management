export type SiteSetting = {
    id: number;

    farm_name: string;
    tagline: string | null;

    logo: string | null;
    favicon: string | null;
    use_database_logo: boolean;
    use_database_favicon: boolean;

    hero_title: string | null;
    hero_subtitle: string | null;
    hero_image: string | null;
    hero_image_srcset?: string | null;
    use_database_hero: boolean;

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

    created_at: string;
    updated_at: string;
};
