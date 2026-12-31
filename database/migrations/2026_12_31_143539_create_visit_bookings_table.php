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
        Schema::create('visit_bookings', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('phone', 30);
            $table->date('preferred_date');
            $table->time('preferred_time');
            $table->unsignedInteger('visitor_count');
            $table->string('purpose')->nullable();
            $table->text('message')->nullable();
            $table->string('status', 20)->default('pending');
            $table->text('admin_notes')->nullable();
            $table->text('last_message')->nullable();
            $table->text('last_email')->nullable();
            $table->string('last_email_subject')->nullable();
            $table->string('communication_method', 20)->default('none');
            $table->string('communication_status', 20)->default('none');
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at'], 'visit_bookings_status_date_index');
            $table->index('preferred_date', 'visit_bookings_preferred_date_index');
            $table->index('name', 'visit_bookings_name_index');
            $table->index('phone', 'visit_bookings_phone_index');
            $table->index('email', 'visit_bookings_email_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('visit_bookings');
    }
};
