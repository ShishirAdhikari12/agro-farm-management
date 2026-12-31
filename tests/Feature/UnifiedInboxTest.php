<?php

use App\Models\Communication;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\User;
use App\Services\StoreCommunication;
use Inertia\Testing\AssertableInertia as Assert;

test('public product inquiries are attached to their published product', function () {
    $product = Product::factory()->create([
        'name' => 'Organic Tomato',
        'slug' => 'organic-tomato',
    ]);

    $this->post(route('products.inquiries.store', $product), [
        'name' => 'Visitor',
        'phone' => '+9779800000000',
        'email' => 'visitor@example.com',
        'message' => 'Is it available this week?',
    ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $communication = Communication::query()->firstOrFail();

    expect($communication->source_type)->toBe('product')
        ->and($communication->source_id)->toBe($product->id)
        ->and($communication->source)->toBeInstanceOf(Product::class)
        ->and($communication->source->is($product))->toBeTrue()
        ->and($communication->status)->toBe(Communication::STATUS_NEW)
        ->and($communication->replied_via)->toBe(Communication::REPLIED_NONE);
});

test('public livestock inquiries are attached to their published livestock', function () {
    $livestock = Livestock::factory()->create([
        'name' => 'Boer Goat',
        'slug' => 'boer-goat',
    ]);

    $this->post(route('livestock.inquiries.store', $livestock), [
        'name' => 'Visitor',
        'phone' => '+9779800000000',
        'message' => 'Can I arrange a visit?',
    ])
        ->assertRedirect()
        ->assertSessionHasNoErrors();

    $communication = Communication::query()->firstOrFail();

    expect($communication->source_type)->toBe('livestock')
        ->and($communication->source_id)->toBe($livestock->id)
        ->and($communication->source)->toBeInstanceOf(Livestock::class)
        ->and($communication->source->is($livestock))->toBeTrue()
        ->and($communication->email)->toBeNull();
});

test('admin can filter inbox by status and search related product names', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create(['name' => 'Organic Tomato']);
    $message = app(StoreCommunication::class)->store([
        'name' => 'Avery Visitor',
        'phone' => '+9779800000000',
        'email' => 'avery@example.com',
        'message' => 'Tell me about this crop.',
    ], $product);
    Communication::factory()->create([
        'name' => 'Another Visitor',
        'status' => Communication::STATUS_CLOSED,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.inbox.index', [
            'search' => 'tomato',
            'status' => Communication::STATUS_NEW,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/inbox/Index')
            ->has('messages.data', 1)
            ->where('messages.data.0.id', $message->id)
            ->where('messages.data.0.source_label', 'Organic Tomato')
            ->where('messages.data.0.source_url', route('admin.products.edit', $product))
            ->where('filters.status', Communication::STATUS_NEW),
        );
});

test('admin reply details include the matching public source link', function () {
    $admin = User::factory()->create();
    $product = Product::factory()->create([
        'slug' => 'organic-tomato',
    ]);
    $livestock = Livestock::factory()->create([
        'slug' => 'boer-goat',
    ]);
    $productCommunication = app(StoreCommunication::class)->store([
        'name' => 'Product visitor',
        'phone' => '+9779800000000',
        'message' => 'Tell me more.',
    ], $product);
    $livestockCommunication = app(StoreCommunication::class)->store([
        'name' => 'Livestock visitor',
        'phone' => '+9779800000000',
        'message' => 'Tell me more.',
    ], $livestock);

    $this->actingAs($admin)
        ->get(route('admin.inbox.show', $productCommunication))
        ->assertInertia(fn (Assert $page) => $page
            ->where('communication.source_public_url', route('products.show', $product->slug)),
        );

    $this->get(route('admin.inbox.show', $livestockCommunication))
        ->assertInertia(fn (Assert $page) => $page
            ->where('communication.source_public_url', route('livestock.show', $livestock->slug)),
        );

    $contactCommunication = Communication::factory()->create();

    $this->get(route('admin.inbox.show', $contactCommunication))
        ->assertInertia(fn (Assert $page) => $page
            ->where('communication.source_public_url', route('home')),
        );
});

test('admin can manage status notes and mark messages contacted by a channel', function () {
    $admin = User::factory()->create();
    $message = Communication::factory()->create([
        'phone' => null,
    ]);

    $this->actingAs($admin)
        ->get(route('admin.inbox.show', $message))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/inbox/Show')
            ->where('communication.source_label', 'Contact Page')
            ->where('communication.status', Communication::STATUS_NEW),
        );

    $this->patch(route('admin.inbox.update', $message), [
        'status' => Communication::STATUS_CLOSED,
        'internal_notes' => 'Resolved by phone.',
    ])->assertRedirect();

    $this->assertDatabaseHas('communications', [
        'id' => $message->id,
        'status' => Communication::STATUS_CLOSED,
        'internal_notes' => 'Resolved by phone.',
    ]);

    $this->patch(route('admin.inbox.reply', $message), [
        'replied_via' => Communication::REPLIED_WHATSAPP,
    ])->assertRedirect();

    $this->assertDatabaseHas('communications', [
        'id' => $message->id,
        'status' => Communication::STATUS_CONTACTED,
        'replied_via' => Communication::REPLIED_WHATSAPP,
    ]);

    expect($message->fresh()->replied_at)->not->toBeNull();

    $this->patch(route('admin.inbox.update', $message), [
        'status' => Communication::STATUS_NEW,
        'internal_notes' => 'Reopened for follow-up.',
    ])->assertRedirect();

    $this->assertDatabaseHas('communications', [
        'id' => $message->id,
        'status' => Communication::STATUS_NEW,
        'internal_notes' => 'Reopened for follow-up.',
    ]);
});

test('admin can delete an inbox message', function () {
    $admin = User::factory()->create();
    $message = Communication::factory()->create();

    $this->actingAs($admin)
        ->delete(route('admin.inbox.destroy', $message))
        ->assertRedirect(route('admin.inbox.index'));

    $this->assertDatabaseMissing('communications', [
        'id' => $message->id,
    ]);
});

test('guests cannot access the admin inbox', function () {
    $message = Communication::factory()->create();

    $this->get(route('admin.inbox.index'))
        ->assertRedirect(route('login'));
    $this->get(route('admin.inbox.show', $message))
        ->assertRedirect(route('login'));
    $this->delete(route('admin.inbox.destroy', $message))
        ->assertRedirect(route('login'));

    $this->assertDatabaseHas('communications', [
        'id' => $message->id,
    ]);
});
