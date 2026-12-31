<?php

namespace App\Models;

use Database\Factories\CommunicationFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Communication extends Model
{
    /** @use HasFactory<CommunicationFactory> */
    use HasFactory;

    public const SOURCE_CONTACT = 'contact';

    public const SOURCE_PRODUCT = 'product';

    public const SOURCE_LIVESTOCK = 'livestock';

    public const STATUS_NEW = 'new';

    public const STATUS_CONTACTED = 'contacted';

    public const STATUS_CLOSED = 'closed';

    public const REPLIED_NONE = 'none';

    public const REPLIED_PHONE = 'phone';

    public const REPLIED_WHATSAPP = 'whatsapp';

    public const REPLIED_EMAIL = 'email';

    protected $fillable = [
        'name',
        'phone',
        'email',
        'subject',
        'message',
        'source_type',
        'source_id',
        'status',
        'internal_notes',
        'replied_via',
        'replied_at',
    ];

    protected function casts(): array
    {
        return [
            'replied_at' => 'datetime',
        ];
    }

    /**
     * @return MorphTo<Model, $this>
     */
    public function source(): MorphTo
    {
        return $this->morphTo(__FUNCTION__, 'source_type', 'source_id')
            ->constrain([
                Product::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
                Livestock::class => fn (Builder $query) => $query->select(['id', 'name', 'slug']),
            ])
            ->morphWith([
                Product::class => [
                    'images' => fn (HasMany $query) => $query
                        ->select(['id', 'product_id', 'sort_order'])
                        ->limit(1)
                        ->with('media'),
                ],
                Livestock::class => [
                    'images' => fn (HasMany $query) => $query
                        ->select(['id', 'livestock_id', 'sort_order'])
                        ->limit(1)
                        ->with('media'),
                ],
            ]);
    }

    public function sourceLabel(): string
    {
        return match ($this->source_type) {
            self::SOURCE_CONTACT => 'Contact Page',
            self::SOURCE_PRODUCT => $this->source instanceof Product
                ? $this->source->name
                : 'Product no longer available',
            self::SOURCE_LIVESTOCK => $this->source instanceof Livestock
                ? $this->source->name
                : 'Livestock no longer available',
            default => 'Unknown source',
        };
    }

    public function sourceAdminUrl(): ?string
    {
        return match (true) {
            $this->source instanceof Product => route('admin.products.edit', $this->source->getKey()),
            $this->source instanceof Livestock => route('admin.livestock.edit', $this->source->getKey()),
            default => null,
        };
    }

    public function sourcePublicUrl(): ?string
    {
        return match (true) {
            $this->source_type === self::SOURCE_CONTACT => route('home'),
            $this->source instanceof Product => route('products.show', $this->source->slug),
            $this->source instanceof Livestock => route('livestock.show', $this->source->slug),
            default => null,
        };
    }

    public function sourceThumbnailUrl(): ?string
    {
        $image = match (true) {
            $this->source instanceof Product => $this->source->images->first(),
            $this->source instanceof Livestock => $this->source->images->first(),
            default => null,
        };

        if (! $image instanceof ProductImage && ! $image instanceof LivestockImage) {
            return null;
        }

        $media = $image->getFirstMedia('images');

        if ($media === null) {
            return null;
        }

        foreach (['thumbnail', 'small', 'medium', 'large'] as $conversion) {
            if ($media->hasGeneratedConversion($conversion)) {
                return $media->getUrl($conversion);
            }
        }

        return null;
    }
}
