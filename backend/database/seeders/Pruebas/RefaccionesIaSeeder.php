<?php

namespace Database\Seeders\Pruebas;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use App\Services\Inventory\InventoryService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Refacciones para probar el asistente de IA con datos que coinciden: cada equipo tiene en el
 * inventario las piezas de su modelo exacto (pantalla, batería, carga, bocina…), algunas sin
 * existencias para ver los avisos de "sin stock".
 *
 * php artisan db:seed --class="Database\Seeders\Pruebas\RefaccionesIaSeeder"
 *
 * Solo agrega productos (por SKU, sin duplicar si se corre otra vez); no crea órdenes ni clientes.
 * Al registrar la orden, captura la marca y el modelo como aparecen en EQUIPOS para que el
 * asistente encuentre las piezas (busca por el modelo: "A52", "M10", "G84", "15IAU7").
 * Las existencias entran por el kardex a nombre del Super usuario o de un administrador.
 */
class RefaccionesIaSeeder extends Seeder
{
    /** Equipos cubiertos: marca y modelo que conviene capturar en la recepción. */
    public const EQUIPOS = [
        'Celular · Samsung · Galaxy A52',
        'Tablet · Lenovo · Tab M10 HD TB-X306F',
        'Celular · Motorola · Moto G84',
        'Laptop · Lenovo · IdeaPad 3 15IAU7',
    ];

    /** [categoría, sku, nombre, marca, compatible con, costo, precio, existencias, ubicación] */
    private const PRODUCTOS = [
        // Samsung Galaxy A52
        ['Pantallas', 'PAN-A52', 'Pantalla Galaxy A52 Super AMOLED con marco', 'Samsung', 'Galaxy A52, Galaxy A52 5G', 900, 1550, 3, 'A1-02'],
        ['Baterías', 'BAT-A52', 'Batería Galaxy A52 (EB-BG781ABY)', 'Samsung', 'Galaxy A52, Galaxy A52 5G', 230, 520, 4, 'A2-02'],
        ['Puertos y conectores', 'PUE-USBC-A', 'Placa de carga USB-C Galaxy serie A', 'Samsung', 'Galaxy A32, A52, A54', 90, 280, 6, 'A3-01'],
        ['Flex y botones', 'FLX-A52-MAIN', 'Flex de interconexión (main) Galaxy A52', 'Samsung', 'Galaxy A52', 95, 320, 0, 'A5-01'],
        ['Flex y botones', 'FLX-A52-BTN', 'Flex de encendido y volumen Galaxy A52', 'Samsung', 'Galaxy A52', 70, 260, 2, 'A5-01'],
        ['Cámaras y bocinas', 'CAM-A52-T', 'Cámara trasera principal 64 MP Galaxy A52', 'Samsung', 'Galaxy A52', 380, 820, 1, 'A4-01'],
        ['Cámaras y bocinas', 'BOC-A52', 'Altavoz inferior Galaxy A52', 'Samsung', 'Galaxy A52', 65, 230, 3, 'A4-02'],
        ['Tapas y carcasas', 'TAP-A52', 'Tapa trasera Galaxy A52', 'Samsung', 'Galaxy A52', 120, 390, 2, 'A6-01'],

        // Lenovo Tab M10 HD 2.ª gen. (y una pantalla de la Tab M10 Plus, para ver que la IA no las confunda)
        ['Pantallas', 'PAN-TABM10HD', 'Pantalla completa (LCD y táctil) Lenovo Tab M10 HD TB-X306F', 'Lenovo', 'Lenovo Tab M10 HD 2.ª gen. TB-X306F, TB-X306X', 780, 1450, 2, 'A1-04'],
        ['Pantallas', 'PAN-TABM10P', 'Pantalla completa Lenovo Tab M10 Plus TB-X606F', 'Lenovo', 'Lenovo Tab M10 Plus TB-X606F', 950, 1690, 1, 'A1-04'],
        ['Baterías', 'BAT-TABM10HD', 'Batería Lenovo Tab M10 HD (L19D1P32)', 'Lenovo', 'Lenovo Tab M10 HD TB-X306F, TB-X306X', 320, 720, 2, 'A2-03'],
        ['Puertos y conectores', 'PUE-TABM10HD', 'Flex de carga USB-C Lenovo Tab M10 HD', 'Lenovo', 'Lenovo Tab M10 HD TB-X306F', 110, 340, 3, 'A3-01'],
        ['Cámaras y bocinas', 'BOC-TABM10HD', 'Bocinas (par) Lenovo Tab M10 HD', 'Lenovo', 'Lenovo Tab M10 HD TB-X306F', 90, 290, 0, 'A4-02'],
        ['Flex y botones', 'FLX-TABM10HD-BTN', 'Flex de encendido y volumen Lenovo Tab M10 HD', 'Lenovo', 'Lenovo Tab M10 HD TB-X306F', 60, 240, 2, 'A5-01'],

        // Motorola Moto G84
        ['Pantallas', 'PAN-G84', 'Pantalla pOLED Moto G84 con marco', 'Motorola', 'Moto G84 5G', 850, 1490, 2, 'A1-03'],
        ['Baterías', 'BAT-G84', 'Batería Moto G84 (QC50)', 'Motorola', 'Moto G84 5G', 210, 490, 0, 'A2-02'],
        ['Puertos y conectores', 'PUE-G84', 'Placa de carga USB-C con micrófono Moto G84', 'Motorola', 'Moto G84 5G', 85, 270, 4, 'A3-01'],
        ['Cámaras y bocinas', 'BOC-G84', 'Altavoz inferior Moto G84', 'Motorola', 'Moto G84 5G', 60, 220, 3, 'A4-02'],
        ['Cámaras y bocinas', 'CAM-G84-T', 'Cámara trasera principal 50 MP Moto G84', 'Motorola', 'Moto G84 5G', 310, 690, 1, 'A4-01'],

        // Laptop Lenovo IdeaPad 3 15IAU7
        ['Ventiladores y disipadores', 'VEN-IP3-15IAU7', 'Ventilador Lenovo IdeaPad 3 15IAU7', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7, 15ITL6', 160, 450, 2, 'B6-01'],
        ['Baterías de laptop', 'BAT-IP3-15IAU7', 'Batería Lenovo IdeaPad 3 15IAU7 (L20M3PF0)', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7, 15ITL6, 15ALC6', 620, 1250, 1, 'B3-01'],
        ['Teclados y touchpads de laptop', 'TEC-IP3-15IAU7', 'Teclado Lenovo IdeaPad 3 15IAU7 español', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7, 15ITL6', 310, 720, 2, 'B5-01'],
        ['Pantallas de laptop', 'PAN-IP3-15IAU7', 'Pantalla 15.6" FHD IPS 30 pines IdeaPad 3 15IAU7', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7, 15ITL6', 1200, 2150, 1, 'B1-01'],
        ['Puertos y conectores', 'PUE-IP3-15IAU7', 'Conector de carga USB-C (placa) IdeaPad 3 15IAU7', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7', 140, 390, 2, 'A3-02'],
        ['Tapas y carcasas', 'BIS-IP3-15IAU7', 'Bisagras (par) Lenovo IdeaPad 3 15IAU7', 'Lenovo', 'Lenovo IdeaPad 3 15IAU7, 15ITL6', 170, 430, 0, 'B4-01'],
    ];

    public function run(InventoryService $inventory): void
    {
        $admin = User::query()
            ->where('is_active', true)
            ->whereHas('role', fn ($q) => $q->whereIn('slug', [Role::SUPER_ADMIN, 'admin']))
            ->orderBy('id')
            ->first();

        if (! $admin) {
            $this->command?->error('No hay Super usuario ni administrador activo: corre primero los catálogos y el Super usuario.');

            return;
        }

        $creados = 0;
        foreach (self::PRODUCTOS as [$categoria, $sku, $nombre, $marca, $compatible, $costo, $precio, $stock, $ubicacion]) {
            if (Product::where('sku', $sku)->exists()) {
                continue;
            }

            DB::transaction(function () use ($inventory, $admin, $categoria, $sku, $nombre, $marca, $compatible, $costo, $precio, $stock, $ubicacion) {
                $product = Product::create([
                    'category_id' => Category::firstOrCreate(['name' => $categoria], ['type' => 'part'])->id,
                    'sku' => $sku,
                    'name' => $nombre,
                    'brand' => $marca,
                    'compatible_with' => $compatible,
                    'type' => 'part',
                    'sellable_at_counter' => false,
                    'usable_in_workshop' => true,
                    'purchase_price' => $costo,
                    'sale_price' => $precio,
                    'stock' => 0,
                    'min_stock' => 1,
                    'location' => $ubicacion,
                    'is_active' => true,
                ]);

                if ($stock > 0) {
                    $inventory->move($product->id, 'stock_in', $stock, $admin, 'Inventario inicial (pruebas de IA)');
                }
            });
            $creados++;
        }

        $this->command?->info("Refacciones para pruebas de IA: {$creados} agregadas (".(count(self::PRODUCTOS) - $creados).' ya existían).');
        $this->command?->line('Equipos cubiertos (tipo · marca · modelo): '.implode(' | ', self::EQUIPOS));
    }
}
