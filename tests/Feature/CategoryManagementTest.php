<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\ProductCatalogSeeder;
use Inertia\Testing\AssertableInertia as Assert;

test('catalog seed data can be loaded more than once', function () {
    $this->seed(ProductCatalogSeeder::class);
    $this->seed(ProductCatalogSeeder::class);

    $this->assertDatabaseCount('categories', 5);
    $this->assertDatabaseCount('products', 12);
});

test('catalog management pages require authentication', function () {
    $this->get(route('admin.products.index'))
        ->assertRedirect(route('login'));

    $this->get(route('admin.categories.index'))
        ->assertRedirect(route('login'));
});

test('admin can create a nested category with a generated slug', function () {
    $user = User::factory()->create();
    $parent = Category::factory()->create();

    $response = $this->actingAs($user)->post(route('admin.categories.store'), [
        'name' => 'Leafy Greens',
        'parent_id' => $parent->id,
        'sort_order' => 2,
    ]);

    $response->assertRedirect(route('admin.categories.index'));
    $this->assertDatabaseHas('categories', [
        'name' => 'Leafy Greens',
        'slug' => 'leafy-greens',
        'parent_id' => $parent->id,
    ]);
});

test('admin category search includes product counts and parent names', function () {
    $user = User::factory()->create();
    $parent = Category::factory()->create(['name' => 'Vegetables']);
    $category = Category::factory()->for($parent, 'parent')->create(['name' => 'Leafy greens']);
    Product::factory()->for($category)->create();

    $this->actingAs($user)
        ->get(route('admin.categories.index', ['search' => 'leafy']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/categories/Index')
            ->has('categories.data', 1)
            ->where('categories.data.0.name', 'Leafy greens')
            ->where('categories.data.0.parent', 'Vegetables')
            ->where('categories.data.0.products_count', 1),
        );
});

test('deleting a category detaches its products and child categories', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();
    $child = Category::factory()->for($category, 'parent')->create();
    $product = Product::factory()->for($category)->create();

    $this->actingAs($user)
        ->delete(route('admin.categories.destroy', $category))
        ->assertRedirect(route('admin.categories.index'));

    $this->assertSoftDeleted('categories', ['id' => $category->id]);
    $this->assertDatabaseHas('categories', ['id' => $child->id, 'parent_id' => null]);
    $this->assertDatabaseHas('products', ['id' => $product->id, 'category_id' => null]);
});
