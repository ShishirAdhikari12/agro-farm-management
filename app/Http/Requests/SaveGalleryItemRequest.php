<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SaveGalleryItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:3000'],
            'category' => ['required', 'string', 'max:100'],
            'display_order' => ['required', 'integer', 'min:0'],
            'is_pinned' => ['required', 'boolean'],
            'pin_order' => ['nullable', 'required_if:is_pinned,1', 'integer', 'between:1,3'],
        ];
    }
}
