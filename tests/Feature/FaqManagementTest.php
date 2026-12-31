<?php

use App\Models\Faq;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('admin can create update and delete an FAQ', function () {
    $admin = User::factory()->create();

    $this->actingAs($admin)
        ->post(route('admin.faqs.store'), [
            'question' => 'Do you offer farm visits?',
            'answer' => 'Yes, please contact us to arrange a visit.',
            'display_order' => 2,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.faqs.index'));

    $faq = Faq::query()->firstOrFail();
    $this->assertDatabaseHas('faqs', [
        'id' => $faq->id,
        'question' => 'Do you offer farm visits?',
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->put(route('admin.faqs.update', $faq), [
            'question' => 'Can I visit the farm?',
            'answer' => 'Please call us before visiting.',
            'display_order' => 1,
            'is_active' => false,
        ])
        ->assertRedirect(route('admin.faqs.index'));

    $this->assertDatabaseHas('faqs', [
        'id' => $faq->id,
        'question' => 'Can I visit the farm?',
        'answer' => 'Please call us before visiting.',
        'display_order' => 1,
        'is_active' => false,
    ]);

    $this->delete(route('admin.faqs.destroy', $faq))
        ->assertRedirect(route('admin.faqs.index'));
    $this->assertDatabaseMissing('faqs', ['id' => $faq->id]);
});

test('admin can search and filter FAQs and results are paginated', function () {
    $admin = User::factory()->create();
    $matchingFaq = Faq::factory()->create([
        'question' => 'How do I order vegetables?',
        'is_active' => true,
        'display_order' => 3,
    ]);
    Faq::factory()->create([
        'question' => 'How do I order livestock?',
        'is_active' => false,
    ]);
    Faq::factory()->create([
        'question' => 'What are your hours?',
        'is_active' => true,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.faqs.index', [
            'search' => 'vegetables',
            'status' => 'active',
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/faqs/Index')
            ->has('faqs.data', 1)
            ->where('faqs.data.0.id', $matchingFaq->id)
            ->where('filters.status', 'active'),
        );

    Faq::factory()->count(21)->create();

    $this->actingAs($admin)
        ->get(route('admin.faqs.index', ['page' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->where('faqs.per_page', 20)
            ->where('faqs.total', 24)
            ->has('faqs.data', 4),
        );
});

test('public FAQ page shows only active FAQs in display order', function () {
    $laterFaq = Faq::factory()->create([
        'question' => 'Later question?',
        'display_order' => 10,
    ]);
    $firstFaq = Faq::factory()->create([
        'question' => 'First question?',
        'display_order' => 1,
    ]);
    Faq::factory()->inactive()->create();

    $this->get(route('faq'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('public/Faq')
            ->has('faqs', 2)
            ->where('faqs.0.id', $firstFaq->id)
            ->where('faqs.1.id', $laterFaq->id),
        );
});

test('guests cannot access FAQ management', function () {
    $this->get(route('admin.faqs.index'))
        ->assertRedirect(route('login'));
});
