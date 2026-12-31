<?php

namespace App\Models;

use Database\Factories\LivestockFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Livestock extends Model
{
    /** @use HasFactory<LivestockFactory> */
    use HasFactory, SoftDeletes;

    protected static function booted(): void
    {
        static::deleting(function (Livestock $livestock): void {
            $livestock->images()->get()->each(
                fn (LivestockImage $image) => $image->delete(),
            );
        });
    }

    protected $fillable = [
        'livestock_category_id',
        'name',
        'slug',
        'breed',
        'gender',
        'age',
        'health_status',
        'description',
        'featured',
        'status',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'featured' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<LivestockCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(LivestockCategory::class, 'livestock_category_id');
    }

    /**
     * @return HasMany<LivestockImage, $this>
     */
    public function images(): HasMany
    {
        return $this->hasMany(LivestockImage::class)->orderBy('sort_order');
    }
}
