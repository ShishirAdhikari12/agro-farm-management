<?php

namespace App\Services;

use App\Models\VisitBooking;

class RecordVisitBookingCommunication
{
    /**
     * @param  array{channel: string, message?: ?string, email_subject?: ?string, email_body?: ?string}  $data
     */
    public function record(VisitBooking $booking, array $data): void
    {
        $attributes = [
            'communication_method' => $data['channel'],
            'communication_status' => VisitBooking::COMMUNICATION_INITIATED,
            'sent_at' => now(),
        ];

        if ($data['channel'] === VisitBooking::METHOD_WHATSAPP) {
            $attributes['last_message'] = $data['message'];
        } elseif ($data['channel'] === VisitBooking::METHOD_EMAIL) {
            $attributes['last_email'] = $data['email_body'];
            $attributes['last_email_subject'] = $data['email_subject'];
        }

        if ($booking->status === VisitBooking::STATUS_PENDING) {
            $attributes['status'] = VisitBooking::STATUS_CONTACTED;
        }

        $booking->update($attributes);
    }
}
