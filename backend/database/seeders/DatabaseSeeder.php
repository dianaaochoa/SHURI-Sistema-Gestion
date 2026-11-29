<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Datos reales para la base del proyecto (php artisan db:seed o migrate:fresh --seed):
 *  1. CatalogSeeder: roles, permisos, estados de orden, niveles de mano de obra, plantillas y configuración.
 *  2. SuperUsuarioSeeder: la cuenta del Super usuario (correo y contraseña del .env).
 *  3. CatalogoProductosSeeder: categorías, productos con su inventario inicial y servicios del taller.
 *
 * No crea ventas, órdenes, clientes ni usuarios de prueba. Los seeders de pruebas están aparte,
 * en database/seeders/Pruebas, y solo se corren a mano.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // CatalogSeeder usa ids fijos: solo se corre en una base vacía (si ya hay roles, ya se corrió)
        if (DB::table('permissions')->doesntExist()) {
            $this->call(CatalogSeeder::class);
        } else {
            $this->command?->warn('Los catálogos base ya existen; se omite CatalogSeeder.');
        }

        $this->call([
            SuperUsuarioSeeder::class,
            CatalogoProductosSeeder::class,
        ]);
    }
}
