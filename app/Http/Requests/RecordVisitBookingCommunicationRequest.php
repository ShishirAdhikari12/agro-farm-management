<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecordVisitBookingCommunicationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'channel' => ['required', Rule::in(['phone', 'whatsapp', 'email'])],
            'message' => ['required_if:channel,whatsapp', 'nullable', 'string', 'max:5000'],
            'email_subject' => ['required_if:channel,email', 'nullable', 'string', 'max:255'],
            'email_body' => ['required_if:channel,email', 'nullable', 'string', 'max:5000'],
        ];
    }
}
