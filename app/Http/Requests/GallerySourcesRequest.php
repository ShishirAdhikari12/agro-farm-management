<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GallerySourcesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'source_type' => ['nullable', 'in:product,livestock,blog'],
            'search' => ['nullable', 'string', 'max:255'],
        ];
    }
}
