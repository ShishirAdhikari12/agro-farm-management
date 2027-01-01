<?php

namespace App\Services;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SeoMetadata
{
    /**
     * @var array<string, array{0: string, 1: string}>
     */
    private const PUBLIC_PAGES = [
        'home' => ['Home', 'Fresh farm products, livestock, and experiences from our agricultural farm.'],
        'about' => ['About', 'Learn about our farm, our approach to agriculture, and the people behind it.'],
        'contact' => ['Contact', 'Contact our farm for products, livestock, visits, and general inquiries.'],
        'products.index' => ['Products', 'Explore fresh agricultural products available from our farm.'],
        'livestock.index' => ['Livestock', 'Explore livestock raised and cared for at our farm.'],
        'news.index' => ['Latest News', 'Read farm updates, announcements, and stories from our team.'],
        'gallery.index' => ['Gallery', 'View photos of our farm, products, livestock, and activities.'],
        'faq' => ['Frequently Asked Questions', 'Find answers about our farm, products, livestock, and visits.'],
        'visit-bookings.create' => ['Book a Farm Visit', 'Plan a visit to our farm and learn more about agriculture.'],
    ];

    /**
     * @return array{
     *     title: string,
     *     description: string,
     *     keywords: string,
     *     canonical_url: string,
     *     image_url: string,
     *     og_type: string,
     *     structured_data: list<array<string, mixed>>
     * }|null
     */
    public function forRequest(Request $request, SiteSetting $siteSettings): ?array
    {
        $routeName = $request->route()?->getName() ?? '';
        $pageMetadata = self::PUBLIC_PAGES[$routeName] ?? null;

        if ($pageMetadata === null) {
            return null;
        }

        [$title, $description] = $pageMetadata;

        if ($routeName === 'home') {
            $farmName = $siteSettings->farm_name ?: 'Sirjanshil Agriculture & Livestock Farm';
            $title = "{$farmName} | Fresh Farm Products & Agro Tourism";
            $description = "Discover fresh agricultural products, healthy livestock, and farm experiences at {$farmName}.";
        }

        return $this->build(
            title: $title,
            descriptionSources: [$description],
            imageUrl: match ($routeName) {
                'home' => $siteSettings->use_database_hero
                    ? $siteSettings->heroImageUrl()
                    : asset('images/og-image.jpg'),
                'about' => $siteSettings->heroImageUrl(),
                default => null,
            },
            canonicalUrl: route($routeName),
            siteSettings: $siteSettings,
        );
    }

    /**
     * @param  list<?string>  $descriptionSources
     * @param  list<array<string, mixed>>  $structuredData
     * @return array{
     *     title: string,
     *     description: string,
     *     keywords: string,
     *     canonical_url: string,
     *     image_url: string,
     *     og_type: string,
     *     structured_data: list<array<string, mixed>>
     * }
     */
    public function build(
        string $title,
        ?string $customTitle = null,
        ?string $customDescription = null,
        array $descriptionSources = [],
        ?string $keywords = null,
        ?string $imageUrl = null,
        ?string $canonicalUrl = null,
        string $ogType = 'website',
        array $structuredData = [],
        ?SiteSetting $siteSettings = null,
    ): array {
        $siteSettings ??= SiteSetting::query()->first() ?? new SiteSetting([
            'farm_name' => 'Sirjanshil',
        ]);
        $farmName = trim((string) ($siteSettings->farm_name ?: config('app.name') ?: 'Farm'));
        $resolvedTitle = trim((string) $customTitle) ?: trim($title) ?: $farmName;

        if ($resolvedTitle !== $farmName
            && ! Str::endsWith($resolvedTitle, "| {$farmName}")
            && ! Str::startsWith($resolvedTitle, "{$farmName} |")) {
            $resolvedTitle .= " | {$farmName}";
        }

        $resolvedDescription = $this->cleanText($customDescription);

        if ($resolvedDescription === null) {
            foreach ($descriptionSources as $descriptionSource) {
                $resolvedDescription = $this->cleanText($descriptionSource);

                if ($resolvedDescription !== null) {
                    break;
                }
            }
        }

        $resolvedDescription ??= $this->cleanText($siteSettings->tagline)
            ?? "Learn more about {$title} at {$farmName}.";

        $resolvedKeywords = trim((string) $keywords);

        if ($resolvedKeywords === '') {
            $resolvedKeywords = collect([$title, $farmName, 'agriculture', 'livestock'])
                ->map(fn (string $keyword): string => trim($keyword))
                ->filter()
                ->unique()
                ->implode(', ');
        }

        $resolvedImage = $imageUrl ?: asset('images/og-image.jpg');
        $canonicalUrl ??= url()->current();

        return [
            'title' => $resolvedTitle,
            'description' => $resolvedDescription,
            'keywords' => $resolvedKeywords,
            'canonical_url' => $canonicalUrl,
            'image_url' => $resolvedImage,
            'og_type' => $ogType,
            'structured_data' => [
                $this->organizationSchema($siteSettings, $resolvedImage),
                ...$structuredData,
            ],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function productSchema(
        string $name,
        string $description,
        string $imageUrl,
        string $canonicalUrl,
    ): array {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'Product',
            'name' => $name,
            'description' => $description,
            'image' => [$imageUrl],
            'url' => $canonicalUrl,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function articleSchema(
        string $title,
        string $description,
        string $imageUrl,
        string $canonicalUrl,
        ?string $publishedAt,
        ?string $authorName,
    ): array {
        return [
            '@context' => 'https://schema.org',
            '@type' => 'Article',
            'headline' => $title,
            'description' => $description,
            'image' => [$imageUrl],
            'datePublished' => $publishedAt,
            'author' => [
                '@type' => 'Person',
                'name' => $authorName ?: 'Farm Team',
            ],
            'mainEntityOfPage' => $canonicalUrl,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function organizationSchema(SiteSetting $siteSettings, string $imageUrl): array
    {
        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'Organization',
            'name' => $siteSettings->farm_name ?: 'Sirjanshil',
            'url' => route('home'),
            'logo' => $siteSettings->logoUrl() ?: asset('logo.svg'),
            'image' => $imageUrl,
            'description' => $siteSettings->tagline
                ?: 'Discover fresh agricultural products, healthy livestock, and farm experiences at '.($siteSettings->farm_name ?: 'Sirjanshil').'.',
        ];

        if ($siteSettings->address) {
            $schema['address'] = [
                '@type' => 'PostalAddress',
                'streetAddress' => $siteSettings->address,
            ];
        }

        if ($siteSettings->phone || $siteSettings->email) {
            $schema['contactPoint'] = [[
                '@type' => 'ContactPoint',
                'contactType' => 'customer service',
                ...($siteSettings->phone ? ['telephone' => $siteSettings->phone] : []),
                ...($siteSettings->email ? ['email' => $siteSettings->email] : []),
            ]];
        }

        $socialLinks = array_values(array_filter([
            $siteSettings->facebook,
            $siteSettings->instagram,
            $siteSettings->youtube,
            $siteSettings->tiktok,
        ]));

        if ($socialLinks !== []) {
            $schema['sameAs'] = $socialLinks;
        }

        return $schema;
    }

    private function cleanText(?string $value): ?string
    {
        $text = preg_replace('/\s+/u', ' ', strip_tags((string) $value));
        $text = trim(html_entity_decode($text ?? '', ENT_QUOTES | ENT_HTML5));

        return $text === '' ? null : Str::limit($text, 160, '');
    }
}
