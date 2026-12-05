<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Bitácora de cada consulta a la IA (diagnóstico asistido, borrador de cotización,
 * pre-diagnóstico del portal): qué se preguntó, qué respondió, el modelo y los tokens.
 * Sirve para controlar el costo y medir qué tanto se aprovechan las sugerencias.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_suggestions', function (Blueprint $table) {
            $table->id();
            $table->enum('type', ['diagnosis', 'quote_draft', 'pre_diagnosis']);
            $table->unsignedBigInteger('service_order_id')->nullable();
            $table->unsignedBigInteger('user_id')->nullable();
            $table->unsignedBigInteger('customer_id')->nullable();
            $table->enum('status', ['success', 'failed']);
            $table->json('input');
            $table->json('output')->nullable();
            $table->string('model', 80)->nullable();
            $table->unsignedInteger('prompt_tokens')->default(0);
            $table->unsignedInteger('output_tokens')->default(0);
            $table->unsignedInteger('duration_ms')->default(0);
            $table->string('error', 255)->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['type', 'created_at'], 'ai_suggestions_type_created_at_index');
            $table->index(['service_order_id'], 'ai_suggestions_service_order_id_index');
            $table->foreign('service_order_id', 'ai_suggestions_service_order_id_foreign')->references('id')->on('service_orders');
            $table->foreign('user_id', 'ai_suggestions_user_id_foreign')->references('id')->on('users');
            $table->foreign('customer_id', 'ai_suggestions_customer_id_foreign')->references('id')->on('customers');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_suggestions');
    }
};
