import { Star } from 'lucide-react';

type Props = {
    rating: number;
};

export default function RatingStars({ rating }: Props) {
    return (
        <span
            role="img"
            aria-label={`${rating} out of 5 stars`}
            className="inline-flex items-center gap-0.5"
        >
            {Array.from({ length: 5 }, (_, index) => (
                <Star
                    key={index}
                    aria-hidden="true"
                    className={`size-4 ${
                        index < rating
                            ? 'fill-primary text-primary'
                            : 'text-muted-foreground/30'
                    }`}
                />
            ))}
        </span>
    );
}
