<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTemporaryImageUploadRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        $purpose = $this->input('purpose');

        if (! $user instanceof User || $user->isDemo()) {
            return false;
        }

        return match ($purpose) {
            'product', 'livestock' => $user->isAdmin() || $user->isStaff(),
            'news-featured', 'news-content', 'gallery', 'testimonial' => $user->isAdmin() || $user->isEditor(),
            'site-logo', 'site-favicon', 'site-hero' => $user->isAdmin(),
            default => false,
        };
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $purpose = $this->input('purpose');
        $targetRules = match ($purpose) {
            'product' => [
                'nullable',
                'integer',
                Rule::exists('products', 'id')->whereNull('deleted_at'),
            ],
            'livestock' => [
                'nullable',
                'integer',
                Rule::exists('livestocks', 'id')->whereNull('deleted_at'),
            ],
            default => ['prohibited'],
        };
        $maximumSize = match ($purpose) {
            'testimonial' => 5120,
            'site-logo' => 2048,
            'site-favicon' => 512,
            'site-hero', 'product', 'livestock' => 10240,
            default => 15360,
        };
        $imageRules = in_array($purpose, ['site-logo', 'site-favicon', 'site-hero'], true)
            ? [
                'required',
                'file',
                'mimes:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,ico,svg',
                'extensions:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,ico,svg',
                'max:'.$maximumSize,
            ]
            : [
                'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:'.$maximumSize,
            ];

        return [
            'purpose' => ['required', 'string', Rule::in([
                'product',
                'livestock',
                'news-featured',
                'news-content',
                'gallery',
                'testimonial',
                'site-logo',
                'site-favicon',
                'site-hero',
            ])],
            'target_id' => $targetRules,
            'image' => $imageRules,
        ];
    }
}
