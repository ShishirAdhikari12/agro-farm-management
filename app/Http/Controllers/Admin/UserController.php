<?php

namespace App\Http\Controllers\Admin;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class UserController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $request->string('search')->trim()->toString();

        $users = User::withTrashed()
            ->whereIn('role', [UserRole::Staff->value, UserRole::Editor->value])
            ->when($search !== '', function ($query) use ($search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->orderBy('name')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (User $user): array => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role->value,
                'disabled' => $user->trashed(),
                'updated_at' => $user->updated_at?->toDateString(),
            ]);

        return Inertia::render('admin/users/Index', [
            'users' => $users,
            'filters' => ['search' => $search],
            'roles' => [
                ['value' => UserRole::Staff->value, 'label' => UserRole::Staff->label()],
                ['value' => UserRole::Editor->value, 'label' => UserRole::Editor->label()],
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'role' => ['required', Rule::in([UserRole::Staff->value, UserRole::Editor->value])],
            'password' => ['required', 'confirmed', Password::defaults()],
        ]);
        unset($data['password_confirmation']);

        User::create([
            ...$data,
            'email_verified_at' => now(),
            'status' => UserStatus::Active,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Staff account created.',
        ]);

        return to_route('admin.users.index');
    }

    public function update(Request $request, int $user): RedirectResponse
    {
        $managedUser = $this->managedUser($user);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($managedUser->id),
            ],
            'role' => ['required', Rule::in([UserRole::Staff->value, UserRole::Editor->value])],
            'password' => ['nullable', 'confirmed', Password::defaults()],
        ]);
        unset($data['password_confirmation']);

        if (blank($data['password'] ?? null)) {
            unset($data['password']);
        }

        $managedUser->update($data);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Staff account updated.',
        ]);

        return to_route('admin.users.index');
    }

    public function disable(int $user): RedirectResponse
    {
        $this->managedUser($user)->delete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Account disabled.',
        ]);

        return to_route('admin.users.index');
    }

    public function enable(int $user): RedirectResponse
    {
        $this->managedUser($user)->restore();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Account enabled.',
        ]);

        return to_route('admin.users.index');
    }

    public function destroy(int $user): RedirectResponse
    {
        $this->managedUser($user)->forceDelete();

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Account permanently deleted.',
        ]);

        return to_route('admin.users.index');
    }

    private function managedUser(int $id): User
    {
        return User::withTrashed()
            ->whereIn('role', [UserRole::Staff->value, UserRole::Editor->value])
            ->findOrFail($id);
    }
}
