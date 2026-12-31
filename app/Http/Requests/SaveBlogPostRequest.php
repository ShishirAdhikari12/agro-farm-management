<?php

namespace App\Http\Requests;

use App\Models\BlogPost;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class SaveBlogPostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $title = $this->input('title');
        $slug = $this->input('slug');

        if ((! is_string($slug) || trim($slug) === '') && is_string($title)) {
            $slug = Str::slug($title);
        }

        if (is_string($slug)) {
            $this->merge(['slug' => Str::slug($slug)]);
        }
    }

    public function rules(): array
    {
        $blogPost = $this->route('blogPost');
        $blogPostId = $blogPost instanceof BlogPost ? $blogPost->getKey() : null;

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', Rule::unique('blog_posts', 'slug')->ignore($blogPostId)],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string', 'max:100000'],
            'status' => ['required', Rule::in([BlogPost::STATUS_DRAFT, BlogPost::STATUS_PUBLISHED])],
            'published_at' => ['nullable', 'date'],
            'is_pinned' => ['required', 'boolean'],
            'author_name' => ['nullable', 'string', 'max:255'],
            'external_links' => ['nullable', 'array', 'max:10'],
            'external_links.*.label' => ['nullable', 'string', 'max:100'],
            'external_links.*.url' => ['required', 'url:http,https', 'max:2048'],
            'seo_title' => ['nullable', 'string', 'max:255'],
            'seo_description' => ['nullable', 'string', 'max:5000'],
            'seo_keywords' => ['nullable', 'string', 'max:500'],
            'featured_image' => [
                $blogPost instanceof BlogPost ? 'nullable' : 'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:15360',
            ],
        ];
    }
}
