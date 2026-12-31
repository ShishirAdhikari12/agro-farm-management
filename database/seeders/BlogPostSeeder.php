<?php

namespace Database\Seeders;

use App\Models\BlogPost;
use Illuminate\Database\Seeder;

class BlogPostSeeder extends Seeder
{
    public function run(): void
    {
        foreach ([
            [
                'title' => 'Sample: Notes from the Vegetable Garden',
                'slug' => 'sample-vegetable-garden-notes',
                'excerpt' => 'A sample farm update for previewing the public news page.',
                'content' => <<<'MARKDOWN'
## A sample update

This is placeholder content created to preview the farm news page. Replace it with verified details before using it as a real farm announcement.

### A seasonal note

Use this space to share what is growing, what visitors can expect, or a story from the garden.
MARKDOWN,
                'published_at' => now()->subDays(1),
                'is_pinned' => true,
                'pinned_at' => now()->subHours(12),
            ],
            [
                'title' => 'Sample: Preparing for a New Growing Season',
                'slug' => 'sample-new-growing-season',
                'excerpt' => 'An example article showing headings, paragraphs, and a short list.',
                'content' => <<<'MARKDOWN'
## A new season

This demo article is sample copy for the news module. Add the farm's own confirmed plans and dates before publishing a real update.

### Planning checklist

- Add a short introduction.
- Share useful seasonal information.
- Include a photo and links when available.
MARKDOWN,
                'published_at' => now()->subDays(2),
                'is_pinned' => true,
                'pinned_at' => now()->subDay(),
            ],
            [
                'title' => 'Sample: A Look at Livestock Care',
                'slug' => 'sample-livestock-care',
                'excerpt' => 'Placeholder content for a farm story about livestock.',
                'content' => <<<'MARKDOWN'
## A sample livestock story

This is fictional preview content, not a statement about current farm practices. Replace it with accurate information before sharing it with visitors.

Use an article like this to introduce an animal, explain a care routine, or announce a livestock update.
MARKDOWN,
                'published_at' => now()->subDays(3),
                'is_pinned' => false,
                'pinned_at' => null,
            ],
            [
                'title' => 'Sample: From Soil to Harvest',
                'slug' => 'sample-soil-to-harvest',
                'excerpt' => 'A sample post for previewing longer article content.',
                'content' => <<<'MARKDOWN'
## From soil to harvest

This sample post demonstrates a longer article layout. Replace this paragraph with a verified story about the farm, its produce, or seasonal work.

Add headings, links, lists, and uploaded images with the editor when preparing a real article.
MARKDOWN,
                'published_at' => now()->subDays(4),
                'is_pinned' => false,
                'pinned_at' => null,
            ],
        ] as $post) {
            BlogPost::query()->firstOrCreate(
                ['slug' => $post['slug']],
                [
                    ...$post,
                    'status' => BlogPost::STATUS_PUBLISHED,
                    'author_name' => 'Farm Team',
                    'external_links' => [],
                ],
            );
        }

        $this->command?->info('Added four sample news posts.');
    }
}
