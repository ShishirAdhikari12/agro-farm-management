<?php

namespace App\Http\Requests;

use App\Models\VisitBooking;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreVisitBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255'],
            'phone' => [
                'required',
                'string',
                'max:30',
                'regex:/^\+?(?=(?:\D*\d){7,15}\D*$)[0-9][0-9\s().-]*$/',
            ],
            'preferred_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'preferred_time' => ['required', 'date_format:H:i'],
            'visitor_count' => ['required', 'integer', 'min:1', 'max:2147483647'],
            'purpose' => ['nullable', Rule::in(array_keys(VisitBooking::PURPOSES))],
            'message' => ['nullable', 'string', 'max:5000'],
        ];
    }
}
