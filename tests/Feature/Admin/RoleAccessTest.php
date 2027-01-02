<?php

use App\Enums\UserRole;
use App\Models\BlogPost;
use App\Models\Livestock;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\DemoUserSeeder;
use Database\Seeders\RoleAccountsSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

test('new accounts default to the admin role to preserve existing access', function () {
    $user = User::factory()->create();

    expect($user->fresh()->role)->toBe(UserRole::Admin);
});

test('every role can access the management dashboard', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('admin.dashboard'))
        ->assertOk();
})->with([
    'admin' => UserRole::Admin,
    'staff' => UserRole::Staff,
    'editor' => UserRole::Editor,
    'demo' => UserRole::Demo,
]);

test('admins retain access to editorial and staff routes', function () {
    $admin = User::factory()->create();

    expect($admin->role)->toBe(UserRole::Admin)
        ->and($admin->hasAnyRole(UserRole::Admin, UserRole::Editor, UserRole::Demo))->toBeTrue();

    $this->actingAs($admin)
        ->get(route('admin.news.index'))
        ->assertOk();
});

test('staff can manage inventory but cannot access editorial, settings, or accounts', function () {
    $staff = User::factory()->create(['role' => UserRole::Staff]);

    $this->actingAs($staff)
        ->get(route('admin.products.index'))
        ->assertOk();

    $this->get(route('admin.inbox.index'))->assertOk();
    $this->get(route('admin.visit-bookings.index'))->assertOk();
    $this->get(route('admin.news.index'))->assertForbidden();
    $this->get(route('admin.siteSettingsRoutes.edit'))->assertForbidden();
    $this->get(route('admin.users.index'))->assertForbidden();

    $this->post(route('admin.products.store'), [
        'name' => 'Staff managed product',
        'slug' => 'staff-managed-product',
        'availability_status' => 'available',
        'status' => 'draft',
    ])->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseHas('products', [
        'name' => 'Staff managed product',
        'status' => 'draft',
    ]);
});

test('editors can manage content and only update product SEO fields', function () {
    $editor = User::factory()->create(['role' => UserRole::Editor]);
    $product = Product::factory()->create([
        'name' => 'Existing product',
        'price' => '25.00',
        'seo_title' => 'Original SEO title',
    ]);
    $livestock = Livestock::factory()->create([
        'name' => 'Existing animal',
        'seo_title' => 'Original animal SEO',
    ]);

    $this->actingAs($editor)
        ->get(route('admin.news.index'))
        ->assertOk();

    $this->get(route('admin.products.edit', $product))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/Form')
            ->where('seoOnly', true),
        );

    $this->put(route('admin.products.update', $product), [
        'name' => 'Unauthorized product name',
        'price' => '1.00',
        'seo_title' => 'Updated SEO title',
        'seo_description' => 'Updated description',
    ])->assertRedirect(route('admin.products.edit', $product));

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Existing product',
        'price' => '25.00',
        'seo_title' => 'Updated SEO title',
        'seo_description' => 'Updated description',
    ]);

    $this->put(route('admin.livestock.update', $livestock), [
        'name' => 'Unauthorized animal name',
        'seo_title' => 'Updated animal SEO',
    ])->assertRedirect(route('admin.livestock.edit', $livestock));

    $this->assertDatabaseHas('livestocks', [
        'id' => $livestock->id,
        'name' => 'Existing animal',
        'seo_title' => 'Updated animal SEO',
    ]);

    $this->post(route('admin.products.store'), [])
        ->assertForbidden();

    $this->get(route('admin.categories.index'))
        ->assertForbidden();
});

test('admin can create disable enable and permanently delete staff accounts', function () {
    $admin = User::factory()->create(['role' => UserRole::Admin]);

    $this->actingAs($admin)
        ->post(route('admin.users.store'), [
            'name' => 'Farm Staff',
            'email' => 'staff@sirjanshil.com',
            'role' => 'staff',
            'password' => 'ValidPassword123!',
            'password_confirmation' => 'ValidPassword123!',
        ])
        ->assertRedirect(route('admin.users.index'));

    $staff = User::query()->where('email', 'staff@sirjanshil.com')->firstOrFail();
    expect($staff->role)->toBe(UserRole::Staff);

    $this->put(route('admin.users.update', $staff), [
        'name' => 'Farm Editor',
        'email' => 'staff@sirjanshil.com',
        'role' => 'editor',
        'password' => '',
        'password_confirmation' => '',
    ])->assertRedirect(route('admin.users.index'));

    expect($staff->fresh()->role)->toBe(UserRole::Editor);

    $this->patch(route('admin.users.disable', $staff))
        ->assertRedirect(route('admin.users.index'));
    $this->assertSoftDeleted('users', ['id' => $staff->id]);

    $this->post(route('logout'))->assertRedirect();
    $this->post(route('login.store'), [
        'email' => 'staff@sirjanshil.com',
        'password' => 'ValidPassword123!',
    ])->assertSessionHasErrors('email');

    $this->actingAs($admin);
    $this->patch(route('admin.users.enable', $staff))
        ->assertRedirect(route('admin.users.index'));
    $this->assertDatabaseHas('users', ['id' => $staff->id, 'deleted_at' => null]);

    $this->delete(route('admin.users.destroy', $staff))
        ->assertRedirect(route('admin.users.index'));
    $this->assertDatabaseMissing('users', ['id' => $staff->id]);
});

test('non-admin users cannot manage staff accounts', function (UserRole $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)
        ->get(route('admin.users.index'))
        ->assertForbidden();
})->with([
    'staff' => UserRole::Staff,
    'editor' => UserRole::Editor,
    'demo' => UserRole::Demo,
]);

test('demo users can browse but cannot save changes and receive a warning', function () {
    $this->seed(DemoUserSeeder::class);
    $demo = User::query()->where('email', config('demo.email'))->firstOrFail();
    $product = Product::factory()->create(['seo_title' => 'Original title']);

    $this->actingAs($demo)
        ->get(route('admin.products.edit', $product))
        ->assertOk();

    $this->from(route('admin.products.edit', $product))
        ->put(route('admin.products.update', $product), [
            'seo_title' => 'Attempted update',
        ])
        ->assertRedirect(route('admin.products.edit', $product))
        ->assertSessionHas(
            'inertia.flash_data.toast.message',
            'Demo accounts are read-only. You cannot upload images, save changes, or delete your account.',
        );

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'seo_title' => 'Original title',
    ]);

    $this->actingAs($demo)
        ->get(route('admin.siteSettingsRoutes.edit'))
        ->assertOk();
    $this->assertDatabaseCount('site_settings', 0);

    $this->from(route('admin.siteSettingsRoutes.edit'))
        ->put(route('admin.siteSettingsRoutes.update'), [
            'farm_name' => 'Attempted change',
        ])
        ->assertRedirect(route('admin.siteSettingsRoutes.edit'));

    $this->assertDatabaseCount('site_settings', 0);
});

test('demo users cannot upload article images through JSON endpoints', function () {
    Storage::fake('local');
    Storage::fake('s3');
    Storage::fake('public');
    $this->seed(DemoUserSeeder::class);
    $demo = User::query()->where('email', config('demo.email'))->firstOrFail();
    $post = BlogPost::factory()->create();

    $this->actingAs($demo)
        ->postJson(route('admin.image-uploads.store'), [
            'purpose' => 'news-content',
            'image' => UploadedFile::fake()->image('demo-upload.png'),
        ])
        ->assertForbidden()
        ->assertJson([
            'message' => 'Demo accounts are read-only. You cannot upload images, save changes, or delete your account.',
        ]);

    expect($post->fresh()->getMedia('content_images'))->toHaveCount(0);
    $this->assertDatabaseCount('temporary_image_uploads', 0);
    expect(Storage::disk('local')->allFiles())->toBe([]);
    expect(Storage::disk('s3')->allFiles())->toBe([]);
    expect(Storage::disk('public')->allFiles())->toBe([]);
});

test('demo users can log out of the read-only portal', function () {
    $demo = User::factory()->create(['role' => UserRole::Demo]);

    $this->actingAs($demo)
        ->post(route('logout'))
        ->assertRedirect();

    $this->assertGuest();
});

test('demo seeder creates the advertised verified read-only account', function () {
    $this->seed(DemoUserSeeder::class);
    $demo = User::query()->where('email', config('demo.email'))->firstOrFail();

    expect($demo->role)->toBe(UserRole::Demo)
        ->and($demo->email_verified_at)->not->toBeNull()
        ->and(Hash::check(config('demo.password'), $demo->password))->toBeTrue();
});

test('role account seeder creates admin staff and editor without resetting passwords', function () {
    config([
        'role-accounts.accounts.admin.password' => 'AdminFarm2027!',
        'role-accounts.accounts.staff.password' => 'StaffFarm2027!',
        'role-accounts.accounts.editor.password' => 'EditorFarm2027!',
    ]);

    $this->seed(RoleAccountsSeeder::class);

    expect(User::query()->where('email', 'admin@sirjanshil.com')->firstOrFail()->role)
        ->toBe(UserRole::Admin)
        ->and(User::query()->where('email', 'staff@sirjanshil.com')->firstOrFail()->role)
        ->toBe(UserRole::Staff)
        ->and(User::query()->where('email', 'editor@sirjanshil.com')->firstOrFail()->role)
        ->toBe(UserRole::Editor);

    $staff = User::query()->where('email', 'staff@sirjanshil.com')->firstOrFail();
    $staff->update(['password' => 'ChangedPassword987!']);

    $this->seed(RoleAccountsSeeder::class);

    expect(Hash::check('ChangedPassword987!', $staff->fresh()->password))->toBeTrue();
});

test('login page displays demo account credentials', function () {
    $this->get(route('login'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/login')
            ->where('demoCredentials.email', config('demo.email'))
            ->where('demoCredentials.password', config('demo.password')),
        );
});
