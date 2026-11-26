import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import livestockCategoryRoutes from '@/routes/admin/livestock-categories';

type CategoryFormData = {
    id: number;
    name: string;
    slug: string;
    parent_id: number | null;
    description: string | null;
    sort_order: number;
};

type Props = {
    category: CategoryFormData | null;
    parents: { id: number; name: string }[];
};

export default function Form({ category, parents }: Props) {
    const [slugEdited, setSlugEdited] = useState(Boolean(category));
    const form = useForm({
        name: category?.name ?? '',
        slug: category?.slug ?? '',
        parent_id: category?.parent_id ? String(category.parent_id) : '',
        description: category?.description ?? '',
        sort_order: category?.sort_order ?? 0,
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (category) {
            form.put(
                livestockCategoryRoutes.update({
                    livestock_category: category.id,
                }).url,
            );
        } else {
            form.post(livestockCategoryRoutes.store().url);
        }
    }

    return (
        <>
            <Head
                title={
                    category
                        ? 'Edit livestock category'
                        : 'Add livestock category'
                }
            />
            <div className="flex flex-col gap-6 p-4 sm:p-6">
                <Heading
                    title={
                        category
                            ? 'Edit livestock category'
                            : 'Add livestock category'
                    }
                    description="Keep your farm animal catalog organized."
                />
                <form onSubmit={submit} className="max-w-3xl space-y-6">
                    <Card className="border-border bg-popover shadow-none">
                        <CardHeader>
                            <CardTitle>Category information</CardTitle>
                            <CardDescription>
                                Choose a clear name and URL for this category.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-5">
                            <div className="grid gap-2">
                                <Label htmlFor="name">Category name</Label>
                                <Input
                                    id="name"
                                    value={form.data.name}
                                    onChange={(event) => {
                                        const name = event.target.value;
                                        form.setData('name', name);
                                        if (!slugEdited) {
                                            form.setData(
                                                'slug',
                                                name
                                                    .toLowerCase()
                                                    .trim()
                                                    .replace(/[^a-z0-9]+/g, '-')
                                                    .replace(/^-|-$/g, ''),
                                            );
                                        }
                                    }}
                                    required
                                />
                                <InputError message={form.errors.name} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="slug">URL slug</Label>
                                <Input
                                    id="slug"
                                    value={form.data.slug}
                                    onChange={(event) => {
                                        setSlugEdited(true);
                                        form.setData(
                                            'slug',
                                            event.target.value,
                                        );
                                    }}
                                    required
                                />
                                <InputError message={form.errors.slug} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="parent_id">
                                    Parent category
                                </Label>
                                <Select
                                    value={form.data.parent_id || 'none'}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'parent_id',
                                            value === 'none' ? '' : value,
                                        )
                                    }
                                >
                                    <SelectTrigger id="parent_id">
                                        <SelectValue placeholder="No parent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            No parent
                                        </SelectItem>
                                        {parents.map((parent) => (
                                            <SelectItem
                                                key={parent.id}
                                                value={String(parent.id)}
                                            >
                                                {parent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.parent_id} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.description} />
                            </div>
                            <div className="grid gap-2 sm:max-w-xs">
                                <Label htmlFor="sort_order">Sort order</Label>
                                <Input
                                    id="sort_order"
                                    type="number"
                                    min="0"
                                    value={form.data.sort_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'sort_order',
                                            Number(event.target.value),
                                        )
                                    }
                                />
                                <InputError message={form.errors.sort_order} />
                            </div>
                        </CardContent>
                    </Card>
                    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button asChild variant="outline">
                            <Link href={livestockCategoryRoutes.index().url}>
                                Cancel
                            </Link>
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {form.processing ? 'Saving...' : 'Save category'}
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

Form.layout = {
    breadcrumbs: [
        {
            title: 'Livestock categories',
            href: livestockCategoryRoutes.index(),
        },
    ],
};
