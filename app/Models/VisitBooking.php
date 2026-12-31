<?php

namespace App\Models;

use Database\Factories\VisitBookingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VisitBooking extends Model
{
    /** @use HasFactory<VisitBookingFactory> */
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_CONTACTED = 'contacted';

    public const STATUS_CONFIRMED = 'confirmed';

    public const STATUS_COMPLETED = 'completed';

    public const STATUS_CANCELLED = 'cancelled';

    public const STATUSES = [
        self::STATUS_PENDING => 'Pending',
        self::STATUS_CONTACTED => 'Contacted',
        self::STATUS_CONFIRMED => 'Confirmed',
        self::STATUS_COMPLETED => 'Completed',
        self::STATUS_CANCELLED => 'Cancelled',
    ];

    public const COMMUNICATION_NONE = 'none';

    public const COMMUNICATION_INITIATED = 'initiated';

    public const METHOD_PHONE = 'phone';

    public const METHOD_WHATSAPP = 'whatsapp';

    public const METHOD_EMAIL = 'email';

    public const PURPOSES = [
        'educational' => 'Educational',
        'farm_tour' => 'Farm Tour',
        'livestock_visit' => 'Livestock Visit',
        'business_discussion' => 'Business Discussion',
        'product_purchase' => 'Product Purchase',
        'other' => 'Other',
    ];

    protected $fillable = [
        'name',
        'email',
        'phone',
        'preferred_date',
        'preferred_time',
        'visitor_count',
        'purpose',
        'message',
        'status',
        'admin_notes',
        'last_message',
        'last_email',
        'last_email_subject',
        'communication_method',
        'communication_status',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'preferred_date' => 'date:Y-m-d',
            'visitor_count' => 'integer',
            'sent_at' => 'datetime',
        ];
    }

    public function purposeLabel(): ?string
    {
        return self::PURPOSES[$this->purpose] ?? null;
    }

    public function preferredTimeLabel(): string
    {
        return substr((string) $this->preferred_time, 0, 5);
    }
}
