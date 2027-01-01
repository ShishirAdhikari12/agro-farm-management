<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class RoleAccountsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            'admin' => UserRole::Admin,
            'staff' => UserRole::Staff,
            'editor' => UserRole::Editor,
        ];

        DB::transaction(function () use ($roles): void {
            foreach ($roles as $key => $role) {
                $account = config("role-accounts.accounts.{$key}");
                $user = User::withTrashed()->where('email', $account['email'])->first();

                if ($user !== null) {
                    if ($user->role !== $role) {
                        throw new RuntimeException("The configured {$key} account email is already assigned to another role.");
                    }

                    continue;
                }

                if (filter_var($account['email'], FILTER_VALIDATE_EMAIL) === false) {
                    throw new RuntimeException("Set a valid email address for the configured {$key} account.");
                }

                if (! is_string($account['password']) || strlen($account['password']) < 12) {
                    throw new RuntimeException("Set a password of at least 12 characters for the configured {$key} account.");
                }

                User::create([
                    'name' => $account['name'],
                    'email' => $account['email'],
                    'email_verified_at' => now(),
                    'password' => $account['password'],
                    'role' => $role,
                    'status' => UserStatus::Active,
                ]);
            }
        });
    }
}
