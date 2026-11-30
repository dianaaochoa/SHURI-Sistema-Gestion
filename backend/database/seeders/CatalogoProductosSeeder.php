<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Services\Inventory\InventoryService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Catálogo real del negocio: categorías, productos (refacciones, accesorios y consumibles)
 * para celulares, tablets, laptops, computadoras, pantallas/TV, consolas y audio,
 * y los servicios de reparación del taller.
 *
 * Solo agrega lo que falta (por nombre de categoría, SKU de producto y nombre de servicio),
 * así que se puede correr varias veces sin duplicar. No crea ventas, órdenes ni clientes.
 * Las existencias iniciales entran por el kardex como "Inventario inicial" a nombre del
 * Super usuario (o de un administrador), por eso debe correrse después de SuperUsuarioSeeder.
 *
 * php artisan db:seed --class=CatalogoProductosSeeder
 */
class CatalogoProductosSeeder extends Seeder
{
    /** [nombre, tipo] — los tipos válidos son part, accessory y consumable */
    private const CATEGORIAS = [
        // Refacciones
        ['Pantallas', 'part'],
        ['Pantallas de laptop', 'part'],
        ['Tarjetas y tiras LED de TV', 'part'],
        ['Baterías', 'part'],
        ['Baterías de laptop', 'part'],
        ['Puertos y conectores', 'part'],
        ['Cámaras y bocinas', 'part'],
        ['Flex y botones', 'part'],
        ['Tapas y carcasas', 'part'],
        ['Placas y componentes', 'part'],
        ['Teclados y touchpads de laptop', 'part'],
        ['Almacenamiento', 'part'],
        ['Memoria RAM', 'part'],
        ['Fuentes de poder', 'part'],
        ['Ventiladores y disipadores', 'part'],
        ['Refacciones de consola', 'part'],
        // Accesorios
        ['Audífonos', 'accessory'],
        ['Cables y cargadores', 'accessory'],
        ['Cargadores de laptop', 'accessory'],
        ['Fundas y micas', 'accessory'],
        ['Mouses y teclados', 'accessory'],
        ['Bocinas', 'accessory'],
        ['Memorias y USB', 'accessory'],
        ['Soportes y bases', 'accessory'],
        ['Smartwatch y correas', 'accessory'],
        ['Controles y gaming', 'accessory'],
        ['Redes y conectividad', 'accessory'],
        // Consumibles
        ['Consumibles de taller', 'consumable'],
    ];

    /** [categoría, sku, nombre, marca, compatible con, costo, precio, existencias, mínimo, mostrador, taller, ubicación] */
    private const PRODUCTOS = [
        // ── Pantallas de celular y tablet
        ['Pantallas', 'PAN-IP11', 'Pantalla iPhone 11 incell', 'Genérica', 'iPhone 11', 480, 850, 4, 2, false, true, 'A1-01'],
        ['Pantallas', 'PAN-IP12', 'Pantalla iPhone 12 / 12 Pro OLED', 'Genérica', 'iPhone 12, iPhone 12 Pro', 950, 1650, 3, 1, false, true, 'A1-01'],
        ['Pantallas', 'PAN-IP13', 'Pantalla iPhone 13 OLED', 'Genérica', 'iPhone 13', 1150, 1950, 3, 1, false, true, 'A1-01'],
        ['Pantallas', 'PAN-IP14', 'Pantalla iPhone 14 OLED', 'Genérica', 'iPhone 14', 1450, 2450, 2, 1, false, true, 'A1-01'],
        ['Pantallas', 'PAN-IP15', 'Pantalla iPhone 15 OLED', 'Genérica', 'iPhone 15', 1900, 3200, 2, 1, false, true, 'A1-01'],
        ['Pantallas', 'PAN-A14', 'Pantalla Galaxy A14 con marco', 'Samsung', 'Galaxy A14', 380, 690, 5, 2, false, true, 'A1-02'],
        ['Pantallas', 'PAN-A34', 'Pantalla Galaxy A34 AMOLED', 'Samsung', 'Galaxy A34', 820, 1390, 3, 1, false, true, 'A1-02'],
        ['Pantallas', 'PAN-A54', 'Pantalla Galaxy A54 AMOLED', 'Samsung', 'Galaxy A54', 950, 1590, 3, 1, false, true, 'A1-02'],
        ['Pantallas', 'PAN-S23', 'Pantalla Galaxy S23 AMOLED original', 'Samsung', 'Galaxy S23', 2600, 3900, 1, 1, false, true, 'A1-02'],
        ['Pantallas', 'PAN-RN12', 'Pantalla Redmi Note 12', 'Xiaomi', 'Redmi Note 12 4G', 520, 920, 4, 2, false, true, 'A1-03'],
        ['Pantallas', 'PAN-RN13', 'Pantalla Redmi Note 13', 'Xiaomi', 'Redmi Note 13 4G', 600, 1050, 3, 1, false, true, 'A1-03'],
        ['Pantallas', 'PAN-MG32', 'Pantalla Moto G32', 'Motorola', 'Moto G32', 420, 780, 3, 1, false, true, 'A1-03'],
        ['Pantallas', 'PAN-MG54', 'Pantalla Moto G54', 'Motorola', 'Moto G54', 480, 860, 3, 1, false, true, 'A1-03'],
        ['Pantallas', 'PAN-IPAD9', 'Digitalizador iPad 9.ª generación', 'Genérica', 'iPad 9 (10.2")', 450, 950, 2, 1, false, true, 'A1-04'],
        ['Pantallas', 'PAN-TABA8', 'Pantalla Galaxy Tab A8 10.5"', 'Samsung', 'Galaxy Tab A8', 900, 1600, 1, 1, false, true, 'A1-04'],

        // ── Pantallas de laptop
        ['Pantallas de laptop', 'PLP-156-30', 'Pantalla laptop 15.6" HD 30 pines slim', 'Genérica', 'HP, Dell, Lenovo, Acer, Asus 15.6" (30 pines)', 950, 1690, 3, 1, false, true, 'B1-01'],
        ['Pantallas de laptop', 'PLP-156-FHD', 'Pantalla laptop 15.6" Full HD IPS 30 pines', 'Genérica', 'Laptops 15.6" FHD (30 pines)', 1250, 2190, 2, 1, false, true, 'B1-01'],
        ['Pantallas de laptop', 'PLP-140-30', 'Pantalla laptop 14" HD 30 pines slim', 'Genérica', 'Laptops 14" (30 pines)', 900, 1590, 2, 1, false, true, 'B1-01'],
        ['Pantallas de laptop', 'PLP-MBA-M1', 'Pantalla completa MacBook Air M1 13"', 'Genérica', 'MacBook Air A2337', 4200, 6900, 1, 1, false, true, 'B1-02'],

        // ── Pantallas y TV
        ['Tarjetas y tiras LED de TV', 'TV-LED-32', 'Kit de tiras LED TV 32"', 'Genérica', 'TV 32" (Samsung, LG, TCL, Hisense)', 220, 480, 4, 2, false, true, 'B2-01'],
        ['Tarjetas y tiras LED de TV', 'TV-LED-43', 'Kit de tiras LED TV 43"', 'Genérica', 'TV 43" (Samsung, LG, TCL, Hisense)', 320, 650, 3, 1, false, true, 'B2-01'],
        ['Tarjetas y tiras LED de TV', 'TV-LED-55', 'Kit de tiras LED TV 55"', 'Genérica', 'TV 55" (Samsung, LG, TCL, Hisense)', 450, 890, 2, 1, false, true, 'B2-01'],
        ['Tarjetas y tiras LED de TV', 'TV-FTE-UNI', 'Tarjeta fuente universal para TV LED 32"-55"', 'Genérica', 'TV LED 32" a 55"', 380, 790, 2, 1, false, true, 'B2-02'],
        ['Tarjetas y tiras LED de TV', 'TV-TCON', 'Tarjeta T-CON para TV 4K', 'Genérica', 'Paneles 4K 43"-55"', 420, 850, 1, 1, false, true, 'B2-02'],
        ['Tarjetas y tiras LED de TV', 'TV-MAIN-TCL', 'Tarjeta main TCL Smart TV 43"', 'TCL', 'TCL 43S5400', 900, 1650, 1, 1, false, true, 'B2-02'],

        // ── Baterías
        ['Baterías', 'BAT-IP11', 'Batería iPhone 11', 'Genérica', 'iPhone 11', 220, 550, 6, 2, false, true, 'A2-01'],
        ['Baterías', 'BAT-IP12', 'Batería iPhone 12 / 12 Pro', 'Genérica', 'iPhone 12, iPhone 12 Pro', 260, 650, 5, 2, false, true, 'A2-01'],
        ['Baterías', 'BAT-IP13', 'Batería iPhone 13', 'Genérica', 'iPhone 13', 300, 720, 5, 2, false, true, 'A2-01'],
        ['Baterías', 'BAT-IP14', 'Batería iPhone 14', 'Genérica', 'iPhone 14', 360, 850, 3, 1, false, true, 'A2-01'],
        ['Baterías', 'BAT-A14', 'Batería Galaxy A14 / A24', 'Samsung', 'Galaxy A14, Galaxy A24', 180, 450, 5, 2, false, true, 'A2-02'],
        ['Baterías', 'BAT-A54', 'Batería Galaxy A54', 'Samsung', 'Galaxy A54', 240, 550, 4, 2, false, true, 'A2-02'],
        ['Baterías', 'BAT-RN12', 'Batería Redmi Note 12 (BN5J)', 'Xiaomi', 'Redmi Note 12', 190, 480, 4, 2, false, true, 'A2-02'],
        ['Baterías', 'BAT-MG', 'Batería Moto G (MC50)', 'Motorola', 'Moto G32, G52, G54', 180, 450, 4, 2, false, true, 'A2-02'],
        ['Baterías', 'BAT-IPAD9', 'Batería iPad 9.ª generación', 'Genérica', 'iPad 7, 8 y 9', 420, 950, 2, 1, false, true, 'A2-03'],
        ['Baterías', 'BAT-SWITCH', 'Batería Nintendo Switch HAC-003', 'Genérica', 'Nintendo Switch', 280, 690, 2, 1, false, true, 'A2-03'],

        // ── Baterías de laptop
        ['Baterías de laptop', 'BLP-HP-HT03', 'Batería laptop HP HT03XL', 'Genérica', 'HP 14, 15 y Pavilion (HT03XL)', 520, 1050, 3, 1, false, true, 'B3-01'],
        ['Baterías de laptop', 'BLP-DEL-WDX', 'Batería laptop Dell WDX0R', 'Genérica', 'Dell Inspiron 5000, Vostro', 580, 1150, 2, 1, false, true, 'B3-01'],
        ['Baterías de laptop', 'BLP-LEN-L16', 'Batería laptop Lenovo L16M2PB1', 'Genérica', 'Lenovo IdeaPad 320, 330', 540, 1090, 2, 1, false, true, 'B3-01'],
        ['Baterías de laptop', 'BLP-ACE-AP18', 'Batería laptop Acer AP18C8K', 'Genérica', 'Acer Aspire 5, Swift 3', 560, 1120, 2, 1, false, true, 'B3-01'],
        ['Baterías de laptop', 'BLP-MBA-M1', 'Batería MacBook Air M1 (A2389)', 'Genérica', 'MacBook Air A2337', 1100, 2200, 1, 1, false, true, 'B3-02'],

        // ── Puertos y conectores
        ['Puertos y conectores', 'PUE-IP11', 'Flex de carga iPhone 11', 'Genérica', 'iPhone 11', 120, 380, 4, 2, false, true, 'A3-01'],
        ['Puertos y conectores', 'PUE-IP13', 'Flex de carga iPhone 13', 'Genérica', 'iPhone 13', 160, 450, 3, 1, false, true, 'A3-01'],
        ['Puertos y conectores', 'PUE-USBC-A', 'Placa de carga USB-C Galaxy serie A', 'Samsung', 'Galaxy A32, A52, A54', 90, 280, 6, 2, false, true, 'A3-01'],
        ['Puertos y conectores', 'PUE-USBC-RN', 'Placa de carga USB-C Redmi Note', 'Xiaomi', 'Redmi Note 11, 12 y 13', 80, 260, 5, 2, false, true, 'A3-01'],
        ['Puertos y conectores', 'PUE-USBC-PIN', 'Pin de carga USB-C para soldar (paquete 5)', 'Genérica', 'Universal USB-C 16 pines', 40, 150, 10, 3, false, true, 'A3-02'],
        ['Puertos y conectores', 'PUE-DC-LAP', 'Jack DC de carga para laptop', 'Genérica', 'HP, Dell, Lenovo (varios)', 45, 180, 8, 3, false, true, 'A3-02'],
        ['Puertos y conectores', 'PUE-HDMI-PS5', 'Puerto HDMI PlayStation 5', 'Genérica', 'PlayStation 5', 60, 250, 4, 2, false, true, 'A3-02'],
        ['Puertos y conectores', 'PUE-USBC-SW', 'Puerto USB-C Nintendo Switch', 'Genérica', 'Nintendo Switch, Switch OLED', 40, 200, 4, 2, false, true, 'A3-02'],

        // ── Cámaras y bocinas
        ['Cámaras y bocinas', 'CAM-IP11-T', 'Cámara trasera iPhone 11', 'Genérica', 'iPhone 11', 380, 850, 2, 1, false, true, 'A4-01'],
        ['Cámaras y bocinas', 'CAM-IP13-T', 'Cámara trasera iPhone 13', 'Genérica', 'iPhone 13', 650, 1350, 1, 1, false, true, 'A4-01'],
        ['Cámaras y bocinas', 'CAM-A54-T', 'Cámara trasera principal Galaxy A54', 'Samsung', 'Galaxy A54', 420, 890, 1, 1, false, true, 'A4-01'],
        ['Cámaras y bocinas', 'BOC-IP12', 'Bocina auricular iPhone 12', 'Genérica', 'iPhone 12', 90, 280, 4, 2, false, true, 'A4-02'],
        ['Cámaras y bocinas', 'BOC-IP11-AL', 'Altavoz inferior iPhone 11', 'Genérica', 'iPhone 11', 80, 260, 4, 2, false, true, 'A4-02'],
        ['Cámaras y bocinas', 'BOC-A-AL', 'Altavoz inferior Galaxy serie A', 'Samsung', 'Galaxy A14, A34, A54', 70, 240, 4, 2, false, true, 'A4-02'],

        // ── Flex y botones
        ['Flex y botones', 'FLX-IP11-ENC', 'Flex de encendido y volumen iPhone 11', 'Genérica', 'iPhone 11', 90, 320, 3, 1, false, true, 'A5-01'],
        ['Flex y botones', 'FLX-A54-LCD', 'Flex de pantalla (main) Galaxy A54', 'Samsung', 'Galaxy A54', 110, 350, 3, 1, false, true, 'A5-01'],
        ['Flex y botones', 'FLX-JOY-SW', 'Joystick analógico Joy-Con', 'Genérica', 'Nintendo Switch Joy-Con', 45, 220, 8, 3, false, true, 'A5-02'],
        ['Flex y botones', 'FLX-JOY-PS5', 'Joystick analógico control DualSense', 'Genérica', 'Control PS5 DualSense', 50, 250, 6, 2, false, true, 'A5-02'],

        // ── Tapas y carcasas
        ['Tapas y carcasas', 'TAP-IP11', 'Tapa trasera de cristal iPhone 11', 'Genérica', 'iPhone 11', 120, 450, 3, 1, false, true, 'A6-01'],
        ['Tapas y carcasas', 'TAP-IP13', 'Tapa trasera de cristal iPhone 13', 'Genérica', 'iPhone 13', 150, 550, 3, 1, false, true, 'A6-01'],
        ['Tapas y carcasas', 'TAP-A54', 'Tapa trasera Galaxy A54', 'Samsung', 'Galaxy A54', 140, 420, 2, 1, false, true, 'A6-01'],
        ['Tapas y carcasas', 'CAR-LAP-BIS', 'Bisagras para laptop 15.6" (par)', 'Genérica', 'HP 15, Lenovo IdeaPad 15', 180, 450, 3, 1, false, true, 'B4-01'],

        // ── Placas y componentes
        ['Placas y componentes', 'PLA-IC-CARGA', 'Circuito integrado de carga Tristar', 'Genérica', 'iPhone 6 a 8', 60, 300, 4, 2, false, true, 'C1-01'],
        ['Placas y componentes', 'PLA-HDMI-IC', 'Circuito retimer HDMI PS5', 'Genérica', 'PlayStation 5', 180, 600, 2, 1, false, true, 'C1-01'],
        ['Placas y componentes', 'PLA-CAPS', 'Kit de capacitores SMD surtidos', 'Genérica', 'Universal', 80, 250, 3, 1, false, true, 'C1-02'],

        // ── Teclados y touchpads de laptop
        ['Teclados y touchpads de laptop', 'TEC-HP-15', 'Teclado laptop HP 15 español', 'Genérica', 'HP 15-da, 15-db, 250 G7', 280, 650, 3, 1, false, true, 'B5-01'],
        ['Teclados y touchpads de laptop', 'TEC-LEN-330', 'Teclado laptop Lenovo IdeaPad 330 español', 'Genérica', 'Lenovo IdeaPad 330-15', 290, 680, 2, 1, false, true, 'B5-01'],
        ['Teclados y touchpads de laptop', 'TEC-DEL-3000', 'Teclado laptop Dell Inspiron 3000 español', 'Genérica', 'Dell Inspiron 15 3000', 300, 690, 2, 1, false, true, 'B5-01'],

        // ── Almacenamiento
        ['Almacenamiento', 'SSD-SATA-480', 'SSD SATA 2.5" 480 GB', 'Kingston', 'Laptops y PC con SATA', 520, 890, 6, 2, true, true, 'C2-01'],
        ['Almacenamiento', 'SSD-SATA-1TB', 'SSD SATA 2.5" 1 TB', 'Crucial', 'Laptops y PC con SATA', 980, 1590, 3, 1, true, true, 'C2-01'],
        ['Almacenamiento', 'SSD-NVME-512', 'SSD M.2 NVMe 512 GB', 'Kingston', 'Laptops y PC con M.2 NVMe', 620, 1090, 5, 2, true, true, 'C2-01'],
        ['Almacenamiento', 'SSD-NVME-1TB', 'SSD M.2 NVMe 1 TB', 'WD', 'Laptops, PC y PS5 con M.2 NVMe', 1150, 1890, 3, 1, true, true, 'C2-01'],
        ['Almacenamiento', 'HDD-1TB-25', 'Disco duro 2.5" 1 TB', 'Seagate', 'Laptops y consolas', 850, 1350, 2, 1, true, true, 'C2-02'],

        // ── Memoria RAM
        ['Memoria RAM', 'RAM-SO4-8', 'Memoria RAM SODIMM DDR4 8 GB 3200', 'Kingston', 'Laptops DDR4', 380, 690, 6, 2, true, true, 'C3-01'],
        ['Memoria RAM', 'RAM-SO4-16', 'Memoria RAM SODIMM DDR4 16 GB 3200', 'Kingston', 'Laptops DDR4', 680, 1190, 3, 1, true, true, 'C3-01'],
        ['Memoria RAM', 'RAM-DI4-8', 'Memoria RAM DIMM DDR4 8 GB 3200', 'ADATA', 'PC de escritorio DDR4', 360, 650, 4, 2, true, true, 'C3-01'],
        ['Memoria RAM', 'RAM-DI4-16', 'Memoria RAM DIMM DDR4 16 GB 3200', 'ADATA', 'PC de escritorio DDR4', 650, 1150, 2, 1, true, true, 'C3-01'],

        // ── Fuentes de poder
        ['Fuentes de poder', 'FTE-ATX-500', 'Fuente de poder ATX 500 W 80 Plus', 'Gigabyte', 'PC de escritorio ATX', 780, 1290, 2, 1, true, true, 'C4-01'],
        ['Fuentes de poder', 'FTE-ATX-650', 'Fuente de poder ATX 650 W 80 Plus Bronze', 'EVGA', 'PC de escritorio ATX', 1050, 1690, 2, 1, true, true, 'C4-01'],

        // ── Ventiladores y disipadores
        ['Ventiladores y disipadores', 'VEN-HP-15', 'Ventilador laptop HP 15', 'Genérica', 'HP 15-da, 15-db', 150, 420, 3, 1, false, true, 'B6-01'],
        ['Ventiladores y disipadores', 'VEN-LEN-330', 'Ventilador laptop Lenovo IdeaPad 330', 'Genérica', 'Lenovo IdeaPad 330-15', 150, 420, 3, 1, false, true, 'B6-01'],
        ['Ventiladores y disipadores', 'VEN-PS4', 'Ventilador PlayStation 4 Slim', 'Genérica', 'PlayStation 4 Slim', 180, 480, 2, 1, false, true, 'B6-02'],
        ['Ventiladores y disipadores', 'VEN-PC-120', 'Ventilador para gabinete 120 mm', 'Genérica', 'PC de escritorio', 60, 150, 8, 3, true, true, 'B6-02'],
        ['Ventiladores y disipadores', 'DIS-CPU', 'Disipador para CPU Intel/AMD', 'Cooler Master', 'Socket LGA1700, AM4, AM5', 280, 520, 2, 1, true, true, 'B6-02'],

        // ── Refacciones de consola
        ['Refacciones de consola', 'CON-LECT-PS4', 'Lector óptico PlayStation 4 (KES-490A)', 'Genérica', 'PlayStation 4 Fat y Slim', 450, 950, 1, 1, false, true, 'C5-01'],
        ['Refacciones de consola', 'CON-JC-CARC', 'Carcasa para Joy-Con (par)', 'Genérica', 'Nintendo Switch Joy-Con', 120, 350, 3, 1, false, true, 'C5-01'],
        ['Refacciones de consola', 'CON-XBX-STK', 'Joystick analógico control Xbox Series', 'Genérica', 'Control Xbox Series X/S', 45, 220, 5, 2, false, true, 'C5-01'],

        // ── Audífonos
        ['Audífonos', 'AUD-BT-TWS', 'Audífonos Bluetooth TWS con estuche', 'Genérica', 'Universal Bluetooth', 180, 399, 10, 3, true, false, 'M1-01'],
        ['Audífonos', 'AUD-BT-ANC', 'Audífonos Bluetooth con cancelación de ruido', 'Xiaomi', 'Universal Bluetooth', 650, 1199, 4, 2, true, false, 'M1-01'],
        ['Audífonos', 'AUD-DIA-BT', 'Audífonos de diadema Bluetooth', 'JBL', 'Universal Bluetooth', 520, 899, 4, 2, true, false, 'M1-01'],
        ['Audífonos', 'AUD-USBC', 'Audífonos alámbricos USB-C', 'Genérica', 'Celulares con USB-C', 70, 179, 12, 4, true, false, 'M1-02'],
        ['Audífonos', 'AUD-35MM', 'Audífonos alámbricos 3.5 mm con micrófono', 'Genérica', 'Universal 3.5 mm', 45, 129, 12, 4, true, false, 'M1-02'],
        ['Audífonos', 'AUD-GAMER', 'Audífonos gamer con micrófono', 'Redragon', 'PC, PS4, PS5, Xbox, Switch', 380, 699, 4, 2, true, false, 'M1-02'],

        // ── Cables y cargadores
        ['Cables y cargadores', 'CAR-20W', 'Cargador USB-C 20 W carga rápida', 'Genérica', 'iPhone, Android con USB-C', 120, 299, 15, 5, true, false, 'M2-01'],
        ['Cables y cargadores', 'CAR-25W-SAM', 'Cargador Samsung 25 W USB-C', 'Samsung', 'Galaxy con carga súper rápida', 260, 499, 8, 3, true, false, 'M2-01'],
        ['Cables y cargadores', 'CAR-65W-GAN', 'Cargador GaN 65 W 2 USB-C + USB-A', 'Ugreen', 'Celulares, tablets y laptops USB-C', 520, 899, 4, 2, true, false, 'M2-01'],
        ['Cables y cargadores', 'CAR-AUTO', 'Cargador para auto USB-C + USB-A', 'Genérica', 'Universal', 90, 229, 8, 3, true, false, 'M2-01'],
        ['Cables y cargadores', 'CAB-C-C-1M', 'Cable USB-C a USB-C 1 m', 'Genérica', 'Universal USB-C', 45, 149, 20, 6, true, false, 'M2-02'],
        ['Cables y cargadores', 'CAB-C-L-1M', 'Cable USB-C a Lightning 1 m', 'Genérica', 'iPhone 5 a 14', 60, 199, 20, 6, true, false, 'M2-02'],
        ['Cables y cargadores', 'CAB-A-C-1M', 'Cable USB-A a USB-C 1 m', 'Genérica', 'Universal USB-C', 35, 119, 20, 6, true, false, 'M2-02'],
        ['Cables y cargadores', 'CAB-HDMI-2M', 'Cable HDMI 2.0 4K 2 m', 'Genérica', 'TV, monitores, consolas y PC', 60, 169, 10, 3, true, false, 'M2-03'],
        ['Cables y cargadores', 'BAN-10K', 'Batería externa (power bank) 10,000 mAh', 'Xiaomi', 'Universal USB-C / USB-A', 280, 549, 6, 2, true, false, 'M2-03'],
        ['Cables y cargadores', 'BAN-20K', 'Batería externa (power bank) 20,000 mAh', 'Anker', 'Universal USB-C / USB-A', 520, 899, 4, 2, true, false, 'M2-03'],

        // ── Cargadores de laptop
        ['Cargadores de laptop', 'CLP-HP-65', 'Cargador laptop HP 65 W punta azul', 'Genérica', 'HP 14, 15, Pavilion (4.5 mm)', 280, 590, 4, 2, true, true, 'M3-01'],
        ['Cargadores de laptop', 'CLP-DEL-65', 'Cargador laptop Dell 65 W punta 4.5 mm', 'Genérica', 'Dell Inspiron, Vostro, Latitude', 290, 610, 3, 1, true, true, 'M3-01'],
        ['Cargadores de laptop', 'CLP-LEN-65', 'Cargador laptop Lenovo 65 W punta cuadrada', 'Genérica', 'Lenovo IdeaPad, ThinkPad', 280, 590, 3, 1, true, true, 'M3-01'],
        ['Cargadores de laptop', 'CLP-USBC-65', 'Cargador laptop USB-C 65 W', 'Genérica', 'Laptops con carga USB-C (PD)', 350, 690, 3, 1, true, true, 'M3-01'],

        // ── Fundas y micas
        ['Fundas y micas', 'MIC-IP13', 'Mica de cristal templado 9D iPhone 13 / 14', 'Genérica', 'iPhone 13, 13 Pro, 14', 18, 99, 30, 8, true, true, 'M4-01'],
        ['Fundas y micas', 'MIC-IP15', 'Mica de cristal templado 9D iPhone 15', 'Genérica', 'iPhone 15', 20, 109, 25, 8, true, true, 'M4-01'],
        ['Fundas y micas', 'MIC-A54', 'Mica de cristal templado Galaxy A54', 'Genérica', 'Galaxy A54', 18, 99, 20, 6, true, true, 'M4-01'],
        ['Fundas y micas', 'MIC-RN13', 'Mica de cristal templado Redmi Note 13', 'Genérica', 'Redmi Note 13', 18, 99, 20, 6, true, true, 'M4-01'],
        ['Fundas y micas', 'MIC-PRIV', 'Mica de privacidad iPhone 13 / 14', 'Genérica', 'iPhone 13, 14', 35, 169, 10, 3, true, true, 'M4-01'],
        ['Fundas y micas', 'FUN-IP13-MS', 'Funda transparente MagSafe iPhone 13', 'Genérica', 'iPhone 13', 60, 249, 10, 3, true, false, 'M4-02'],
        ['Fundas y micas', 'FUN-IP15-SIL', 'Funda de silicón iPhone 15', 'Genérica', 'iPhone 15', 50, 229, 10, 3, true, false, 'M4-02'],
        ['Fundas y micas', 'FUN-A54-ANT', 'Funda antigolpes Galaxy A54', 'Genérica', 'Galaxy A54', 45, 199, 10, 3, true, false, 'M4-02'],
        ['Fundas y micas', 'FUN-TAB-10', 'Funda con teclado para tablet 10"', 'Genérica', 'Tablets de 10" a 10.5"', 220, 499, 4, 2, true, false, 'M4-03'],
        ['Fundas y micas', 'FUN-LAP-156', 'Funda acolchada para laptop 15.6"', 'Genérica', 'Laptops de 15.6"', 150, 349, 5, 2, true, false, 'M4-03'],

        // ── Mouses y teclados
        ['Mouses y teclados', 'MOU-INAL', 'Mouse inalámbrico 2.4 GHz', 'Logitech', 'PC, laptop', 160, 299, 8, 3, true, false, 'M5-01'],
        ['Mouses y teclados', 'MOU-GAMER', 'Mouse gamer RGB 7200 DPI', 'Redragon', 'PC, laptop', 220, 449, 4, 2, true, false, 'M5-01'],
        ['Mouses y teclados', 'TEC-USB', 'Teclado alámbrico USB español', 'Logitech', 'PC, laptop', 180, 329, 5, 2, true, false, 'M5-01'],
        ['Mouses y teclados', 'TEC-COMBO', 'Combo teclado y mouse inalámbricos', 'Logitech', 'PC, laptop', 380, 699, 4, 2, true, false, 'M5-01'],
        ['Mouses y teclados', 'TEC-MEC', 'Teclado mecánico gamer RGB', 'Redragon', 'PC, laptop', 650, 1199, 2, 1, true, false, 'M5-02'],
        ['Mouses y teclados', 'MOU-PAD', 'Mouse pad extendido 80 × 30 cm', 'Genérica', 'Universal', 80, 199, 6, 2, true, false, 'M5-02'],

        // ── Bocinas
        ['Bocinas', 'BOC-BT-MINI', 'Bocina Bluetooth portátil mini', 'Genérica', 'Universal Bluetooth', 150, 349, 6, 2, true, false, 'M6-01'],
        ['Bocinas', 'BOC-BT-GO', 'Bocina Bluetooth resistente al agua', 'JBL', 'Universal Bluetooth', 650, 999, 3, 1, true, false, 'M6-01'],
        ['Bocinas', 'BOC-PC-USB', 'Bocinas para PC USB 2.0', 'Genérica', 'PC, laptop', 140, 299, 4, 2, true, false, 'M6-01'],

        // ── Memorias y USB
        ['Memorias y USB', 'USB-64', 'Memoria USB 3.2 64 GB', 'Kingston', 'Universal USB-A', 90, 189, 12, 4, true, false, 'M7-01'],
        ['Memorias y USB', 'USB-128', 'Memoria USB 3.2 128 GB', 'Kingston', 'Universal USB-A', 150, 299, 8, 3, true, false, 'M7-01'],
        ['Memorias y USB', 'MSD-64', 'Memoria microSD 64 GB clase 10 con adaptador', 'SanDisk', 'Celulares, cámaras, Switch', 110, 219, 12, 4, true, false, 'M7-01'],
        ['Memorias y USB', 'MSD-128', 'Memoria microSD 128 GB clase 10 con adaptador', 'SanDisk', 'Celulares, cámaras, Switch', 180, 349, 8, 3, true, false, 'M7-01'],
        ['Memorias y USB', 'HUB-USBC', 'Hub USB-C 6 en 1 (HDMI, USB, SD)', 'Ugreen', 'Laptops y tablets USB-C', 380, 749, 3, 1, true, false, 'M7-02'],
        ['Memorias y USB', 'OTG-USBC', 'Adaptador OTG USB-C a USB-A', 'Genérica', 'Celulares y tablets USB-C', 25, 89, 15, 5, true, false, 'M7-02'],

        // ── Soportes y bases
        ['Soportes y bases', 'SOP-AUTO-MAG', 'Soporte magnético para auto', 'Genérica', 'Celulares', 60, 179, 8, 3, true, false, 'M8-01'],
        ['Soportes y bases', 'SOP-ESCR', 'Soporte de escritorio para celular o tablet', 'Genérica', 'Celulares y tablets', 70, 199, 6, 2, true, false, 'M8-01'],
        ['Soportes y bases', 'SOP-LAP', 'Base para laptop con ventiladores', 'Genérica', 'Laptops hasta 17"', 240, 499, 3, 1, true, false, 'M8-01'],
        ['Soportes y bases', 'SOP-TRIP', 'Tripié con aro de luz 26 cm', 'Genérica', 'Celulares', 220, 449, 3, 1, true, false, 'M8-01'],

        // ── Smartwatch y correas
        ['Smartwatch y correas', 'SWT-BAND', 'Pulsera inteligente Smart Band', 'Xiaomi', 'Android e iOS', 520, 899, 3, 1, true, false, 'M9-01'],
        ['Smartwatch y correas', 'COR-AW-SIL', 'Correa de silicón Apple Watch 41/45 mm', 'Genérica', 'Apple Watch serie 4 a 9', 40, 149, 10, 3, true, false, 'M9-01'],
        ['Smartwatch y correas', 'MIC-AW', 'Protector de pantalla Apple Watch 45 mm', 'Genérica', 'Apple Watch 45 mm', 20, 99, 10, 3, true, false, 'M9-01'],

        // ── Controles y gaming
        ['Controles y gaming', 'CTL-PS4', 'Control inalámbrico compatible PS4', 'Genérica', 'PlayStation 4, PC', 380, 699, 3, 1, true, false, 'M10-01'],
        ['Controles y gaming', 'CTL-XBX', 'Control inalámbrico Xbox Series', 'Microsoft', 'Xbox Series X/S, Xbox One, PC', 1050, 1499, 2, 1, true, false, 'M10-01'],
        ['Controles y gaming', 'CTL-SW-PRO', 'Control Pro compatible Nintendo Switch', 'Genérica', 'Nintendo Switch', 420, 799, 2, 1, true, false, 'M10-01'],
        ['Controles y gaming', 'CTL-BASE-PS5', 'Base de carga doble para control PS5', 'Genérica', 'Control PS5 DualSense', 220, 449, 3, 1, true, false, 'M10-02'],

        // ── Redes y conectividad
        ['Redes y conectividad', 'RED-USB-WIFI', 'Adaptador WiFi USB doble banda', 'TP-Link', 'PC, laptop', 180, 349, 4, 2, true, false, 'M11-01'],
        ['Redes y conectividad', 'RED-REP-WIFI', 'Repetidor WiFi 300 Mbps', 'TP-Link', 'Universal', 280, 499, 3, 1, true, false, 'M11-01'],
        ['Redes y conectividad', 'RED-CAB-3M', 'Cable de red Ethernet Cat 6 3 m', 'Genérica', 'Universal RJ45', 40, 119, 10, 3, true, false, 'M11-01'],

        // ── Consumibles de taller
        ['Consumibles de taller', 'CON-B7000', 'Pegamento B-7000 50 ml', 'Genérica', 'Pantallas y tapas', 40, 120, 10, 3, true, true, 'T1-01'],
        ['Consumibles de taller', 'CON-T7000', 'Pegamento negro T-7000 50 ml', 'Genérica', 'Pantallas y tapas', 45, 130, 8, 3, false, true, 'T1-01'],
        ['Consumibles de taller', 'CON-ALCO', 'Alcohol isopropílico 99 % 1 L', 'Genérica', 'Limpieza de placas', 120, 260, 4, 2, true, true, 'T1-01'],
        ['Consumibles de taller', 'CON-PASTA', 'Pasta térmica 4 g', 'Arctic', 'CPU, GPU, consolas', 90, 199, 8, 3, true, true, 'T1-02'],
        ['Consumibles de taller', 'CON-FLUX', 'Flux en jeringa 10 cc', 'Amtech', 'Microsoldadura', 110, 0, 6, 2, false, true, 'T1-02'],
        ['Consumibles de taller', 'CON-ESTANO', 'Soldadura de estaño 0.5 mm 100 g', 'Genérica', 'Microsoldadura', 130, 0, 4, 2, false, true, 'T1-02'],
        ['Consumibles de taller', 'CON-KAPTON', 'Cinta kapton 10 mm', 'Genérica', 'Aislamiento térmico', 35, 0, 6, 2, false, true, 'T1-03'],
        ['Consumibles de taller', 'CON-MALLA', 'Malla desoldadora 2 mm', 'Genérica', 'Microsoldadura', 40, 0, 6, 2, false, true, 'T1-03'],
        ['Consumibles de taller', 'CON-ADH-BAT', 'Adhesivo para batería iPhone (paquete 10)', 'Genérica', 'iPhone 8 a 15', 50, 0, 6, 2, false, true, 'T1-03'],
        ['Consumibles de taller', 'CON-ADH-PAN', 'Empaque adhesivo de pantalla iPhone (paquete 10)', 'Genérica', 'iPhone 11 a 15', 60, 0, 6, 2, false, true, 'T1-03'],
    ];

    /** [nombre, descripción, tipo de equipo, precio de mano de obra, minutos estimados] */
    private const SERVICIOS = [
        ['Cambio de pantalla de celular', 'Desarmado, cambio de pantalla, pegado y prueba táctil', 'Celular', 300, 60],
        ['Cambio de batería de celular', 'Cambio de batería y calibración', 'Celular', 300, 45],
        ['Cambio de puerto de carga de celular', 'Cambio de flex o placa de carga y prueba de carga', 'Celular', 580, 90],
        ['Cambio de tapa trasera de celular', 'Retiro de cristal trasero y colocación de tapa nueva', 'Celular', 580, 90],
        ['Cambio de cámara de celular', 'Cambio de módulo de cámara y prueba de enfoque', 'Celular', 300, 45],
        ['Cambio de bocina o micrófono de celular', 'Cambio de altavoz, auricular o micrófono', 'Celular', 300, 45],
        ['Limpieza por humedad de celular', 'Desarmado, baño ultrasónico y limpieza de placa', 'Celular', 650, 120],
        ['Microsoldadura de placa', 'Reparación de componentes o circuitos en la placa', 'Celular', 650, 180],
        ['Liberación de software y actualización', 'Reinstalación del sistema y respaldo de información', 'Celular', 300, 60],
        ['Cambio de pantalla de tablet', 'Cambio de digitalizador o pantalla completa de tablet', 'Tablet', 580, 120],
        ['Cambio de batería de tablet', 'Cambio de batería de tablet', 'Tablet', 580, 90],
        ['Cambio de pantalla de laptop', 'Cambio de panel LCD/LED y prueba de imagen', 'Laptop', 300, 60],
        ['Cambio de teclado de laptop', 'Cambio de teclado interno', 'Laptop', 580, 90],
        ['Cambio de batería de laptop', 'Cambio de batería interna o externa', 'Laptop', 300, 30],
        ['Cambio de jack de carga de laptop', 'Desoldado y cambio del conector DC', 'Laptop', 650, 120],
        ['Cambio de bisagras de laptop', 'Cambio de bisagras y reforzado de carcasa', 'Laptop', 580, 120],
        ['Mantenimiento preventivo de laptop', 'Limpieza interna, cambio de pasta térmica y revisión de ventilador', 'Laptop', 450, 90],
        ['Instalación de SSD y clonación de disco', 'Instalación de SSD y migración del sistema', 'Laptop', 350, 90],
        ['Formateo e instalación de sistema operativo', 'Respaldo, formateo, instalación de Windows y controladores', 'Computadora', 400, 120],
        ['Eliminación de virus y optimización', 'Limpieza de software malicioso y optimización del arranque', 'Computadora', 350, 90],
        ['Armado y configuración de PC', 'Armado de componentes, cableado y pruebas de estrés', 'Computadora', 650, 180],
        ['Mantenimiento preventivo de PC de escritorio', 'Limpieza interna, pasta térmica y revisión de fuente', 'Computadora', 400, 90],
        ['Cambio de fuente de poder de PC', 'Instalación de fuente nueva y prueba de voltajes', 'Computadora', 300, 45],
        ['Cambio de tiras LED de TV', 'Desarmado del panel y cambio del kit de retroiluminación', 'Pantalla / TV', 650, 150],
        ['Cambio de tarjeta fuente de TV', 'Diagnóstico y cambio de la tarjeta de alimentación', 'Pantalla / TV', 580, 90],
        ['Cambio de tarjeta main o T-CON de TV', 'Cambio de tarjeta principal o T-CON y prueba de imagen', 'Pantalla / TV', 580, 90],
        ['Cambio de puerto HDMI de consola', 'Desoldado y cambio del puerto HDMI', 'Consola', 650, 120],
        ['Mantenimiento de consola', 'Limpieza interna, pasta térmica y revisión de ventilador', 'Consola', 450, 90],
        ['Cambio de joystick de control', 'Desoldado y cambio del módulo analógico (drift)', 'Consola', 300, 60],
        ['Cambio de lector óptico de consola', 'Cambio del lector y prueba de lectura de discos', 'Consola', 580, 90],
        ['Reparación de audífonos o bocinas', 'Cambio de batería, puerto de carga o soldadura de cables', 'Audio', 300, 60],
    ];

    public function run(InventoryService $inventory): void
    {
        $now = now();

        // Categorías: insertOrIgnore respeta el índice único del nombre (no duplica)
        DB::table('categories')->insertOrIgnore(array_map(fn ($c) => [
            'name' => $c[0], 'type' => $c[1], 'created_at' => $now, 'updated_at' => $now,
        ], self::CATEGORIAS));
        $categories = Category::query()->get()->keyBy('name');

        // Las existencias iniciales entran por el kardex a nombre del Super usuario o de un administrador
        $by = User::query()
            ->whereHas('role', fn ($q) => $q->whereIn('slug', [Role::SUPER_ADMIN, 'admin']))
            ->orderBy('id')
            ->first();

        if (! $by) {
            $this->command?->error('No hay Super usuario ni administrador: corre primero SuperUsuarioSeeder.');

            return;
        }

        $created = 0;
        foreach (self::PRODUCTOS as [$category, $sku, $name, $brand, $compatible, $cost, $price, $stock, $min, $counter, $workshop, $location]) {
            if (Product::where('sku', $sku)->exists()) {
                continue;
            }

            $categoryModel = $categories[$category];

            DB::transaction(function () use ($inventory, $by, $categoryModel, $sku, $name, $brand, $compatible, $cost, $price, $stock, $min, $counter, $workshop, $location) {
                $product = Product::create([
                    'category_id' => $categoryModel->id,
                    'sku' => $sku,
                    'name' => $name,
                    'brand' => $brand,
                    'compatible_with' => $compatible,
                    'type' => $categoryModel->type,
                    'sellable_at_counter' => $counter,
                    'usable_in_workshop' => $workshop,
                    'purchase_price' => $cost,
                    'sale_price' => $price,
                    'stock' => 0,
                    'min_stock' => $min,
                    'location' => $location,
                    'is_active' => true,
                ]);

                $inventory->move($product->id, 'stock_in', $stock, $by, 'Inventario inicial');
            });
            $created++;
        }

        $services = 0;
        foreach (self::SERVICIOS as [$name, $description, $deviceType, $price, $minutes]) {
            $service = Service::firstOrCreate(['name' => $name], [
                'description' => $description,
                'device_type' => $deviceType,
                'price' => $price,
                'estimated_minutes' => $minutes,
                'is_active' => true,
            ]);
            $services += $service->wasRecentlyCreated ? 1 : 0;
        }

        $this->command?->info("Catálogo: {$created} productos y {$services} servicios agregados.");
    }
}
