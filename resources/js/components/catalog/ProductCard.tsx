import { Link } from '@inertiajs/react';
import Image from '@/components/ui/Image';
import { Card, CardContent } from '@/components/ui/card';
import productRoutes from '@/routes/products';
import type { CatalogProduct } from '@/components/catalog/types';
import ShareButton from '@/components/public/ShareButton';

type Props = {
    product: CatalogProduct;
};

export default function ProductCard({ product }: Props) {
    const href = productRoutes.show({ product: product.slug }).url;

    return (
        <Card className="gap-0 overflow-hidden border-border bg-popover p-0 shadow-none">
            <Link href={href} className="group block">
                <Image
                    src={product.image ?? undefined}
                    alt={product.name}
                    className="aspect-[4/3] w-full bg-sidebar-accent"
                    srcSet={product.image_srcset ?? undefined}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    imgProps={{
                        className:
                            'object-cover transition-transform duration-300 group-hover:scale-[1.03]',
                    }}
                    fallback={
                        <div className="flex aspect-[4/3] w-full items-center justify-center bg-sidebar-accent text-sm text-muted-foreground">
                            Farm fresh
                        </div>
                    }
                />
            </Link>
            <CardContent className="space-y-2 p-4">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {product.category ?? 'From our farm'}
                </p>
                <h2 className="text-lg font-semibold text-foreground">
                    <Link href={href} className="hover:text-primary">
                        {product.name}
                    </Link>
                </h2>
                {product.short_description && (
                    <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {product.short_description}
                    </p>
                )}
                {product.price && (
                    <p className="pt-1 text-sm font-semibold text-foreground">
                        {product.currency ?? 'NPR'}{' '}
                        {Number(product.price).toLocaleString()}
                    </p>
                )}
                <ShareButton
                    title={product.name}
                    text={product.short_description ?? undefined}
                    url={href}
                    className="mt-2"
                />
            </CardContent>
        </Card>
    );
}
