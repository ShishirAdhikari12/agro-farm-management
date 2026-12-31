import { Link } from '@inertiajs/react';
import { Beef } from 'lucide-react';
import Image from '@/components/ui/Image';
import { Card, CardContent } from '@/components/ui/card';
import livestockRoutes from '@/routes/livestock';
import type { CatalogLivestock } from '@/components/catalog/livestock-types';

type Props = {
    livestock: CatalogLivestock;
};

export default function LivestockCard({ livestock }: Props) {
    return (
        <Card className="gap-0 overflow-hidden border-border bg-popover p-0 shadow-none">
            <Link
                href={livestockRoutes.show({ livestock: livestock.slug }).url}
                className="group block"
            >
                <Image
                    src={livestock.image ?? undefined}
                    alt={livestock.name}
                    className="aspect-[4/3] w-full bg-sidebar-accent"
                    srcSet={livestock.image_srcset ?? undefined}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    imgProps={{
                        className:
                            'object-cover transition-transform duration-300 group-hover:scale-[1.03]',
                    }}
                    fallback={
                        <div className="flex aspect-[4/3] w-full items-center justify-center bg-sidebar-accent text-muted-foreground">
                            <Beef aria-hidden="true" className="size-10" />
                        </div>
                    }
                />
                <CardContent className="space-y-2 p-4">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        {livestock.category ?? 'From our farm'}
                    </p>
                    <h2 className="text-lg font-semibold text-foreground group-hover:text-primary">
                        {livestock.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {[livestock.breed, livestock.gender, livestock.age]
                            .filter(Boolean)
                            .join(' · ') || 'Farm raised with care'}
                    </p>
                    {livestock.health_status && (
                        <p className="text-sm text-muted-foreground">
                            Health: {livestock.health_status}
                        </p>
                    )}
                </CardContent>
            </Link>
        </Card>
    );
}
