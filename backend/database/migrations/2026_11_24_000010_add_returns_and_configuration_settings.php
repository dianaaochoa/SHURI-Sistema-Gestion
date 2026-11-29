<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Claves de configuración del módulo 11: devoluciones y notas de crédito (C3),
 * horario del chat y qué pasa después del resguardo (J9), y cláusulas de la
 * hoja de recepción (AD9.3). Solo agrega las que falten: no cambia el esquema
 * ni pisa valores que el administrador ya haya editado.
 */
return new class extends Migration
{
    /** @return array<int, array{0: string, 1: string, 2: string, 3: string, 4: string}> */
    private function settings(): array
    {
        $clauses = json_encode([
            ['title' => 'Diagnóstico', 'text' => 'La revisión cuesta {revision} y se descuenta del total si apruebas la reparación.'],
            ['title' => 'Presupuesto', 'text' => 'Tiene vigencia de {vigencia}. Después de ese plazo puede cambiar el precio de las refacciones.'],
            ['title' => 'Garantía', 'text' => '{garantia}. Cubre la falla reparada y las piezas instaladas; no cubre golpes, humedad ni manipulación de terceros.'],
            ['title' => 'Equipos en bodega', 'text' => 'Después de {diasSinCobro} sin recoger se cobra almacenaje de {almacenaje} por día. {resguardo}'],
            ['title' => 'Datos e información', 'text' => 'SHURI no se hace responsable por la información del equipo. Recomendamos respaldarla antes de dejarlo.'],
        ], JSON_UNESCAPED_UNICODE);

        return [
            ['return_days', '7', 'integer', 'cash', 'Días después de la compra para aceptar devoluciones (C3)'],
            ['credit_note_valid_days', '90', 'integer', 'cash', 'Días que vale una nota de crédito'],
            ['chat_opens_hour', '9', 'integer', 'workshop', 'Hora en que abre el chat del portal (lunes a sábado)'],
            ['chat_closes_hour', '19', 'integer', 'workshop', 'Hora en que cierra el chat del portal'],
            ['after_abandonment', 'custody', 'text', 'workshop', 'Al cumplir los días de resguardo: custody = pasa a resguardo, charge = se sigue cobrando, notify = solo se avisa'],
            ['receipt_clauses', $clauses, 'json', 'documents', 'Cláusulas de la hoja de recepción (título y texto)'],
        ];
    }

    public function up(): void
    {
        $now = now();
        DB::table('settings')->insertOrIgnore(array_map(fn ($s) => [
            'key' => $s[0], 'value' => $s[1], 'type' => $s[2], 'group' => $s[3], 'description' => $s[4], 'updated_at' => $now,
        ], $this->settings()));
    }

    public function down(): void
    {
        DB::table('settings')->whereIn('key', array_column($this->settings(), 0))->delete();
    }
};
