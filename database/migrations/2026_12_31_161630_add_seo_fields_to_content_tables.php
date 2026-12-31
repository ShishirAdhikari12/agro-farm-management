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
            $table->string('seo_keywords', 500)->nullable();
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->string('seo_keywords', 500)->nullable();
        });

        Schema::table('blog_posts', function (Blueprint $table): void {
            $table->string('seo_title')->nullable();
            $table->text('seo_description')->nullable();
            $table->string('seo_keywords', 500)->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropColumn('seo_keywords');
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->dropColumn('seo_keywords');
        });

        Schema::table('blog_posts', function (Blueprint $table): void {
            $table->dropColumn(['seo_title', 'seo_description', 'seo_keywords']);
        });
    }
};
