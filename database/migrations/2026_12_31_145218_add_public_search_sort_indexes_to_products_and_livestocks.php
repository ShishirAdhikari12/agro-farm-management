<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->index(
                ['status', 'published_at', 'id'],
                'products_status_published_id_index',
            );
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->index(
                ['status', 'published_at', 'id'],
                'livestocks_status_published_id_index',
            );
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex('products_status_published_id_index');
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->dropIndex('livestocks_status_published_id_index');
        });
    }
};
