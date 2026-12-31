export type CatalogProduct = {
    id: number;
    name: string;
    slug: string;
    short_description: string | null;
    price: string | null;
    currency: string | null;
    category: string | null;
    image: string | null;
    image_srcset: string | null;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links: PaginationLink[];
    from: number | null;
    to: number | null;
    total: number;
};
