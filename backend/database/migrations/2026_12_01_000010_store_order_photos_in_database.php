<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Fotos de las órdenes (recepción en caja y evidencias del técnico) guardadas en la base.
 * En producción la API corre en Render, cuyo disco se borra en cada reinicio; por eso la
 * imagen (ya reducida a ~200 KB en el navegador) va en la columna `content`.
 * `stage` dice en qué etapa la tomó el técnico (diagnosis, repair, exit…).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('order_files', function (Blueprint $table) {
            $table->string('stage', 20)->nullable()->after('type');
        });
        // LONGBLOB: el tipo binary() de Laravel crea un BLOB de solo 64 KB
        DB::statement('ALTER TABLE `order_files` ADD `content` LONGBLOB NULL AFTER `size_bytes`');
    }

    public function down(): void
    {
        Schema::table('order_files', function (Blueprint $table) {
            $table->dropColumn(['stage', 'content']);
        });
    }
};
