<?php

namespace App\Http\Requests;

use App\Models\LivestockCategory;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveLivestockCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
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
        $category = $this->route('livestock_category');
        $categoryId = $category instanceof LivestockCategory ? $category->getKey() : null;
        $parentIdRules = [
            'nullable',
            'integer',
            Rule::exists('livestock_categories', 'id')->whereNull('deleted_at'),
        ];

        if ($categoryId !== null) {
            $parentIdRules[] = Rule::notIn([$categoryId]);
        }

        return [
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('livestock_categories', 'slug')->ignore($categoryId)],
            'parent_id' => $parentIdRules,
            'description' => ['nullable', 'string', 'max:5000'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ];
    }
}
