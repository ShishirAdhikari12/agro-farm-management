<?php

namespace App\Http\Requests;

use App\Models\Livestock;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveLivestockRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        return $user instanceof User
            && ($user->isAdmin() || $user->isStaff() || ($user->isEditor() && $this->isMethod('put')));
    }

    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');
        $name = $this->input('name');

        if ((! is_string($slug) || trim($slug) === '') && is_string($name)) {
            $slug = Str::slug($name);
        }

        if (is_string($slug)) {
            $this->merge(['slug' => Str::slug($slug)]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $seoRules = [
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:5000'],
            'seo_keywords' => ['nullable', 'string', 'max:500'],
        ];

        if ($this->user() instanceof User && $this->user()->isEditor()) {
            return $seoRules;
        }

        $livestock = $this->route('livestock');
        $livestockId = $livestock instanceof Livestock ? $livestock->getKey() : null;

        return [
            'livestock_category_id' => [
                'nullable',
                'integer',
                Rule::exists('livestock_categories', 'id')->whereNull('deleted_at'),
            ],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('livestocks', 'slug')->ignore($livestockId)],
            'breed' => ['nullable', 'string', 'max:255'],
            'gender' => ['nullable', Rule::in(['female', 'male', 'other'])],
            'age' => ['nullable', 'string', 'max:100'],
            'health_status' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:10000'],
            'featured' => ['sometimes', 'boolean'],
            'status' => ['required', Rule::in(['draft', 'published', 'archived'])],
            ...$seoRules,
            'image_uploads' => ['sometimes', 'array', 'max:12'],
            'image_uploads.*' => ['required', 'uuid'],
            'image_order' => ['sometimes', 'array'],
            'image_order.*' => ['required', 'string', 'regex:/^(existing:[0-9]+|upload:[0-9a-fA-F-]{36})$/'],
        ];
    }
}
