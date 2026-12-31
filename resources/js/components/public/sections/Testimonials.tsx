import Image from '@/components/ui/Image';
import { Card, CardContent } from '@/components/ui/card';
import RatingStars from '@/components/testimonials/RatingStars';

export type TestimonialItem = {
    id: number;
    customer_name: string;
    location: string | null;
    rating: number;
    review: string;
    photo_url: string | null;
};

type Props = {
    testimonials: TestimonialItem[];
};

export default function Testimonials({ testimonials }: Props) {
    if (testimonials.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="testimonials-heading"
            className="scroll-reveal mt-10 w-full md:mt-14"
        >
            <div className="mb-5">
                <p className="text-sm font-medium tracking-wide text-primary uppercase">
                    From our customers
                </p>
                <h2
                    id="testimonials-heading"
                    className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                >
                    What people say about us
                </h2>
            </div>

            {testimonials.length > 0 ? (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {testimonials.map((testimonial) => (
                        <Card
                            key={testimonial.id}
                            className="border-border bg-popover shadow-none transition-shadow duration-300 hover:shadow-md"
                        >
                            <CardContent className="flex h-full flex-col gap-4 p-5 sm:p-6">
                                <RatingStars rating={testimonial.rating} />
                                <blockquote className="flex-1 text-sm leading-relaxed text-foreground/90">
                                    “{testimonial.review}”
                                </blockquote>
                                <div className="flex items-center gap-3 border-t border-border pt-4">
                                    {testimonial.photo_url ? (
                                        <Image
                                            src={testimonial.photo_url}
                                            alt={testimonial.customer_name}
                                            className="size-11 shrink-0 rounded-full border border-border"
                                            fallback={
                                                <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground">
                                                    {testimonial.customer_name
                                                        .slice(0, 1)
                                                        .toUpperCase()}
                                                </div>
                                            }
                                            imgProps={{
                                                className:
                                                    'size-full rounded-full object-cover',
                                            }}
                                        />
                                    ) : (
                                        <div
                                            aria-hidden="true"
                                            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted font-semibold text-muted-foreground"
                                        >
                                            {testimonial.customer_name
                                                .slice(0, 1)
                                                .toUpperCase()}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold">
                                            {testimonial.customer_name}
                                        </p>
                                        {testimonial.location && (
                                            <p className="truncate text-xs text-muted-foreground">
                                                {testimonial.location}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-border bg-popover p-8 text-center text-sm text-muted-foreground">
                    Customer stories will appear here as they are shared.
                </p>
            )}
        </section>
    );
}
