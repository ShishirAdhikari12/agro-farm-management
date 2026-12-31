<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSiteSettingRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'farm_name' => [
                'required',
                'string',
                'max:255',
            ],

            'tagline' => [
                'nullable',
                'string',
                'max:255',
            ],

            'logo' => [
                'nullable',
                'image:allow_svg',
                'extensions:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,svg',
                'max:2048',
            ],

            'favicon' => [
                'nullable',
                'mimes:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,ico,svg',
                'extensions:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,ico,svg',
                'max:512',
            ],

            'use_database_logo' => [
                'sometimes',
                'boolean',
            ],

            'use_database_favicon' => [
                'sometimes',
                'boolean',
            ],

            'hero_title' => [
                'nullable',
                'string',
                'max:255',
            ],

            'hero_subtitle' => [
                'nullable',
                'string',
            ],

            'hero_image' => [
                'nullable',
                'image:allow_svg',
                'extensions:jpg,jpeg,png,gif,bmp,webp,avif,heic,heif,svg',
                'max:10240',
            ],

            'use_database_hero' => [
                'sometimes',
                'boolean',
            ],

            'phone' => [
                'nullable',
                'string',
                'max:50',
            ],

            'email' => [
                'nullable',
                'email',
                'max:255',
            ],

            'website' => [
                'nullable',
                'url',
                'max:255',
            ],

            'address' => [
                'nullable',
                'string',
            ],

            'business_hours' => [
                'nullable',
                'string',
                'max:2000',
            ],

            'map_embed_url' => [
                'nullable',
                'url',
                'regex:#^https://(?:www\\.)?google\\.com/maps/embed(?:\\?|$)#',
                'max:2048',
            ],

            'facebook' => [
                'nullable',
                'url',
                'max:255',
            ],

            'instagram' => [
                'nullable',
                'url',
                'max:255',
            ],

            'youtube' => [
                'nullable',
                'url',
                'max:255',
            ],

            'tiktok' => [
                'nullable',
                'url',
                'max:255',
            ],

            'whatsapp' => [
                'nullable',
                'string',
                'max:50',
            ],
        ];
    }
}
