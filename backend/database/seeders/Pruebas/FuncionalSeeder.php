<?php

namespace Database\Seeders\Pruebas;

use Database\Seeders\CatalogoProductosSeeder;
use Database\Seeders\CatalogSeeder;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FuncionalSeeder extends Seeder
{
    public function run(): void
    {
        if (DB::table('permissions')->doesntExist()) {
            $this->call(CatalogSeeder::class);
        }

        $this->call([
            UsuariosPruebaSeeder::class,
            CatalogoProductosSeeder::class,
            CatalogoAmpliadoSeeder::class,
            RefaccionesIaSeeder::class,
        ]);
    }
}
