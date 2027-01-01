<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::withTrashed()->firstOrNew([
            'email' => config('demo.email'),
        ]);

        $user->forceFill([
            'name' => 'Demo User',
            'email_verified_at' => now(),
            'password' => config('demo.password'),
            'role' => UserRole::Demo,
            'status' => UserStatus::Active,
            'deleted_at' => null,
        ])->save();
    }
}
