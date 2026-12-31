import InputError from '@/components/input-error';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

type SeoFieldName = 'seo_title' | 'seo_description' | 'seo_keywords';

type Props = {
    values: Record<SeoFieldName, string>;
    errors: Partial<Record<SeoFieldName, string>>;
    onChange: (field: SeoFieldName, value: string) => void;
};

export default function SeoFields({ values, errors, onChange }: Props) {
    return (
        <Card className="border-border bg-popover shadow-none">
            <CardHeader>
                <CardTitle>Search engine preview</CardTitle>
                <CardDescription>
                    Optional metadata for search results and social sharing.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5">
                <div className="grid gap-2">
                    <Label htmlFor="seo_title">Meta title</Label>
                    <Input
                        id="seo_title"
                        value={values.seo_title}
                        onChange={(event) =>
                            onChange('seo_title', event.target.value)
                        }
                    />
                    <InputError message={errors.seo_title} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="seo_description">Meta description</Label>
                    <Textarea
                        id="seo_description"
                        value={values.seo_description}
                        onChange={(event) =>
                            onChange('seo_description', event.target.value)
                        }
                    />
                    <InputError message={errors.seo_description} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="seo_keywords">Meta keywords</Label>
                    <Input
                        id="seo_keywords"
                        value={values.seo_keywords}
                        onChange={(event) =>
                            onChange('seo_keywords', event.target.value)
                        }
                        placeholder="Comma-separated keywords"
                    />
                    <InputError message={errors.seo_keywords} />
                </div>
            </CardContent>
        </Card>
    );
}
