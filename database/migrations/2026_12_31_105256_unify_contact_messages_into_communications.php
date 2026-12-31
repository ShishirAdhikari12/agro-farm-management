<?php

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
        Schema::rename('contact_messages', 'communications');

        Schema::table('communications', function (Blueprint $table): void {
            $table->string('email')->nullable()->change();
            $table->string('subject')->nullable()->change();
        });

        Schema::table('communications', function (Blueprint $table): void {
            $table->string('source_type')->default('contact');
            $table->unsignedBigInteger('source_id')->nullable();
            $table->string('status', 20)->default('new');
            $table->text('internal_notes')->nullable();
            $table->string('replied_via', 20)->default('none');
            $table->timestamp('replied_at')->nullable();

            $table->index(['source_type', 'source_id'], 'communications_source_index');
            $table->index(['status', 'created_at'], 'communications_status_date_index');
            $table->index(['replied_via', 'created_at'], 'communications_reply_date_index');
            $table->index('name', 'communications_name_index');
            $table->index('phone', 'communications_phone_index');
            $table->index('email', 'communications_email_index');
            $table->index('subject', 'communications_subject_index');
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->index('name', 'products_name_search_index');
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->index('name', 'livestocks_name_search_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('communications', function (Blueprint $table): void {
            $table->dropIndex('communications_source_index');
            $table->dropIndex('communications_status_date_index');
            $table->dropIndex('communications_reply_date_index');
            $table->dropIndex('communications_name_index');
            $table->dropIndex('communications_phone_index');
            $table->dropIndex('communications_email_index');
            $table->dropIndex('communications_subject_index');
        });

        DB::table('communications')
            ->whereNull('email')
            ->update(['email' => '']);
        DB::table('communications')
            ->whereNull('subject')
            ->update(['subject' => '']);

        Schema::table('communications', function (Blueprint $table): void {
            $table->dropColumn([
                'source_type',
                'source_id',
                'status',
                'internal_notes',
                'replied_via',
                'replied_at',
            ]);
            $table->string('email')->nullable(false)->change();
            $table->string('subject')->nullable(false)->change();
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex('products_name_search_index');
        });

        Schema::table('livestocks', function (Blueprint $table): void {
            $table->dropIndex('livestocks_name_search_index');
        });

        Schema::rename('communications', 'contact_messages');
    }
};
