<?php

use App\Models\BlogPost;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('gallery_items', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('category', 100);
            $table->string('source_type', 20);
            $table->unsignedBigInteger('source_id')->nullable();
            $table->foreignId('source_media_id')->nullable()->constrained('media')->cascadeOnDelete();
            $table->boolean('is_pinned')->default(false);
            $table->unsignedTinyInteger('pin_order')->nullable();
            $table->unsignedInteger('display_order')->default(0);
            $table->timestamps();

            $table->unique('source_media_id');
            $table->index(['source_type', 'source_id'], 'gallery_items_source_index');
            $table->index(['is_pinned', 'pin_order'], 'gallery_items_pin_order_index');
            $table->index(['category', 'display_order'], 'gallery_items_category_order_index');
        });

        Schema::create('gallery_pin_locks', function (Blueprint $table): void {
            $table->unsignedTinyInteger('id')->primary();
        });

        DB::table('gallery_pin_locks')->insert(['id' => 1]);
        DB::table('media')
            ->where('model_type', BlogPost::class)
            ->update(['model_type' => 'blog']);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::table('media')
            ->where('model_type', 'blog')
            ->update(['model_type' => BlogPost::class]);
        Schema::dropIfExists('gallery_pin_locks');
        Schema::dropIfExists('gallery_items');
    }
};
