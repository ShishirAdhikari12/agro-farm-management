import { Head, Link, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import testimonialRoutes from '@/routes/admin/testimonials';

type TestimonialFormData = {
    id: number;
    customer_name: string;
    location: string | null;
    rating: number;
    review: string;
    display_order: number;
    is_active: boolean;
    photo_url: string | null;
};

type Props = {
    testimonial: TestimonialFormData | null;
};

export default function Form({ testimonial }: Props) {
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const form = useForm({
        customer_name: testimonial?.customer_name ?? '',
        location: testimonial?.location ?? '',
        rating: testimonial?.rating ?? 5,
        review: testimonial?.review ?? '',
        display_order: testimonial?.display_order ?? 0,
        is_active: testimonial?.is_active ?? true,
        photo: null as File | null,
        remove_photo: false,
    });

    useEffect(() => {
        if (!form.data.photo) {
            setPhotoPreview(null);

            return;
        }

        const preview = URL.createObjectURL(form.data.photo);
        setPhotoPreview(preview);

        return () => URL.revokeObjectURL(preview);
    }, [form.data.photo]);

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const url = testimonial
            ? testimonialRoutes.update({
                  testimonial: testimonial.id,
              }).url
            : testimonialRoutes.store().url;

        form.transform((data) => ({
            ...data,
            ...(testimonial ? { _method: 'put' } : {}),
        }));
        form.post(url, { forceFormData: true });
    }

    const displayedPhoto = form.data.remove_photo
        ? null
        : (photoPreview ?? testimonial?.photo_url);

    return (
        <>
            <Head
                title={testimonial ? 'Edit testimonial' : 'Add testimonial'}
            />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title={testimonial ? 'Edit testimonial' : 'Add testimonial'}
                    description="Manage the customer review and how it appears on the homepage."
                />
                <form
                    onSubmit={submit}
                    className="max-w-3xl space-y-6"
                    encType="multipart/form-data"
                >
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Customer review</CardTitle>
                            <CardDescription>
                                Active reviews appear on the public homepage.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="customer_name">
                                    Customer name *
                                </Label>
                                <Input
                                    id="customer_name"
                                    value={form.data.customer_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'customer_name',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.customer_name}
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="location">Location</Label>
                                <Input
                                    id="location"
                                    value={form.data.location}
                                    onChange={(event) =>
                                        form.setData(
                                            'location',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.location} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="rating">Rating *</Label>
                                <Input
                                    id="rating"
                                    type="number"
                                    min="1"
                                    max="5"
                                    value={form.data.rating}
                                    onChange={(event) =>
                                        form.setData(
                                            'rating',
                                            Number(event.target.value),
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.rating} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="review">Review *</Label>
                                <Textarea
                                    id="review"
                                    rows={6}
                                    value={form.data.review}
                                    onChange={(event) =>
                                        form.setData(
                                            'review',
                                            event.target.value,
                                        )
                                    }
                                    required
                                />
                                <InputError message={form.errors.review} />
                            </div>
                            <div className="grid gap-2 sm:max-w-xs">
                                <Label htmlFor="display_order">
                                    Display order *
                                </Label>
                                <Input
                                    id="display_order"
                                    type="number"
                                    min="0"
                                    value={form.data.display_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'display_order',
                                            Number(event.target.value),
                                        )
                                    }
                                    required
                                />
                                <InputError
                                    message={form.errors.display_order}
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <Checkbox
                                    id="is_active"
                                    checked={form.data.is_active}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'is_active',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label htmlFor="is_active">
                                    Active on homepage
                                </Label>
                                <InputError message={form.errors.is_active} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Customer photo</CardTitle>
                            <CardDescription>
                                Optional. JPG, PNG, or WebP up to 5 MB.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {displayedPhoto && (
                                <img
                                    src={displayedPhoto}
                                    alt="Customer photo preview"
                                    className="size-24 rounded-full border border-border object-cover"
                                />
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="photo">Photo</Label>
                                <Input
                                    id="photo"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(event) => {
                                        form.setData(
                                            'photo',
                                            event.target.files?.[0] ?? null,
                                        );
                                        if (event.target.files?.[0]) {
                                            form.setData('remove_photo', false);
                                        }
                                    }}
                                />
                                <InputError message={form.errors.photo} />
                            </div>
                            {testimonial?.photo_url && (
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        id="remove_photo"
                                        checked={form.data.remove_photo}
                                        onCheckedChange={(checked) =>
                                            form.setData(
                                                'remove_photo',
                                                checked === true,
                                            )
                                        }
                                    />
                                    <Label htmlFor="remove_photo">
                                        Remove current photo
                                    </Label>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild variant="outline">
                            <Link href={testimonialRoutes.index().url}>
                                Cancel
                            </Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing
                                ? 'Saving...'
                                : testimonial
                                  ? 'Save changes'
                                  : 'Create testimonial'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [
        { title: 'Testimonials', href: testimonialRoutes.index() },
        { title: 'Edit', href: '#' },
    ],
};
