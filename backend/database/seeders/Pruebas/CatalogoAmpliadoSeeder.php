<?php

namespace Database\Seeders\Pruebas;

use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\Supplier;
use App\Models\User;
use App\Services\Inventory\InventoryService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

/**
 * Catálogo ampliado para pruebas del equipo: proveedores, categorías nuevas, refacciones por modelo
 * (celulares, tablets, laptops, consolas y smartwatch), accesorios y consumibles.
 *
 * Las refacciones se arman por modelo: cada celular trae pantalla, batería, placa de carga, tapa,
 * cámara, altavoz y flex, con el modelo en "compatible con" (como lo busca el asistente de IA).
 * Los modelos son los mismos que sugiere el formulario de "Nueva orden".
 *
 * Solo agrega lo que falta (por SKU), así que se puede correr varias veces. Algunas piezas quedan
 * sin existencias a propósito, para probar las solicitudes de refacciones y los pedidos.
 *
 * php artisan db:seed --class="Database\Seeders\Pruebas\CatalogoAmpliadoSeeder"
 */
class CatalogoAmpliadoSeeder extends Seeder
{
    /** [nombre, contacto, teléfono, correo, RFC, días de crédito, notas] */
    private const SUPPLIERS = [
        ['Refacciones Móviles del Centro', 'Jorge Ramírez', '3312345601', 'ventas@refamoviles.test', 'RMC190312AB1', 15, 'Pantallas, baterías y flex de celular y tablet'],
        ['MobilParts Guadalajara', 'Karla Méndez', '3312345602', 'pedidos@mobilparts.test', 'MPG200101CD2', 7, 'Refacciones originales Samsung y Motorola'],
        ['Laptop Parts MX', 'Héctor Salas', '5512345603', 'contacto@laptopparts.test', 'LPM180505EF3', 30, 'Pantallas, teclados, baterías y ventiladores de laptop'],
        ['Consolas y Más Refacciones', 'Diana Ortiz', '3312345604', 'ventas@consolasymas.test', 'CMR210707GH4', 15, 'Refacciones de PlayStation, Xbox y Nintendo'],
        ['Distribuidora Tecnológica del Bajío', 'Luis Herrera', '4771234565', 'mayoreo@dtbajio.test', 'DTB170909IJ5', 30, 'Accesorios, cables, cargadores y audio'],
        ['Insumos para Taller Electrónico', 'Paola Núñez', '3312345606', 'insumos@tallerelectronico.test', 'ITE220202KL6', 0, 'Consumibles y herramientas de taller'],
    ];

    /** [nombre, tipo] — categorías que no trae el catálogo base */
    private const CATEGORIES = [
        ['Refacciones de smartwatch', 'part'],
        ['Refacciones de impresora', 'part'],
        ['Refacciones de audio', 'part'],
        ['Herramientas de taller', 'consumable'],
        ['Protectores y estuches de tablet', 'accessory'],
        ['Gaming y streaming', 'accessory'],
    ];

    /**
     * Celulares: [marca, código para el SKU, modelo, nivel de precio]
     * Nivel: 1 económico, 2 gama media, 3 gama alta, 4 premium.
     */
    private const PHONES = [
        ['Apple', 'IPXR', 'iPhone XR', 2], ['Apple', 'IPSE22', 'iPhone SE (2022)', 2], ['Apple', 'IP11P', 'iPhone 11 Pro', 3],
        ['Apple', 'IP12M', 'iPhone 12 mini', 3], ['Apple', 'IP13P', 'iPhone 13 Pro', 4], ['Apple', 'IP14P', 'iPhone 14 Pro', 4],
        ['Apple', 'IP15P', 'iPhone 15 Pro', 4], ['Apple', 'IP16', 'iPhone 16', 4],
        ['Samsung', 'GA05', 'Galaxy A05', 1], ['Samsung', 'GA15', 'Galaxy A15', 1], ['Samsung', 'GA24', 'Galaxy A24', 2],
        ['Samsung', 'GA25', 'Galaxy A25', 2], ['Samsung', 'GA32', 'Galaxy A32', 2], ['Samsung', 'GA33', 'Galaxy A33', 2],
        ['Samsung', 'GA35', 'Galaxy A35', 2], ['Samsung', 'GA53', 'Galaxy A53', 2], ['Samsung', 'GA55', 'Galaxy A55', 3],
        ['Samsung', 'GS21FE', 'Galaxy S21 FE', 3], ['Samsung', 'GS22', 'Galaxy S22', 3], ['Samsung', 'GS22U', 'Galaxy S22 Ultra', 4],
        ['Samsung', 'GS24', 'Galaxy S24', 4],
        ['Motorola', 'ME13', 'Moto E13', 1], ['Motorola', 'ME22', 'Moto E22', 1], ['Motorola', 'MG23', 'Moto G23', 1],
        ['Motorola', 'MG24', 'Moto G24', 1], ['Motorola', 'MG52', 'Moto G52', 2], ['Motorola', 'MG73', 'Moto G73', 2],
        ['Motorola', 'MG85', 'Moto G85', 2], ['Motorola', 'MED40', 'Edge 40', 3],
        ['Xiaomi', 'R12C', 'Redmi 12C', 1], ['Xiaomi', 'R13C', 'Redmi 13C', 1], ['Xiaomi', 'RN11', 'Redmi Note 11', 2],
        ['Xiaomi', 'RN13P', 'Redmi Note 13 Pro', 2], ['Xiaomi', 'PX5', 'Poco X5', 2], ['Xiaomi', 'PX6', 'Poco X6', 2],
        ['Huawei', 'Y9P', 'Y9 Prime', 1], ['Huawei', 'P30L', 'P30 Lite', 2], ['Huawei', 'NOVA9', 'Nova 9', 2],
        ['Honor', 'HX6', 'Honor X6', 1], ['Honor', 'HX8A', 'Honor X8a', 2],
        ['Oppo', 'OA17', 'A17', 1], ['Oppo', 'OA58', 'A58', 1], ['Oppo', 'OA78', 'A78', 2],
        ['Realme', 'RC53', 'C53', 1], ['Realme', 'RC55', 'C55', 1],
        ['Vivo', 'VY17S', 'Y17s', 1], ['Vivo', 'VY36', 'Y36', 1],
        ['ZTE', 'ZA54', 'Blade A54', 1], ['ZTE', 'ZV50', 'Blade V50', 1],
    ];

    /** Piezas de celular: [categoría, prefijo del SKU, nombre, costo base, ubicación] */
    private const PHONE_PARTS = [
        ['Pantallas', 'PAN', 'Pantalla', 420, 'A1-05'],
        ['Baterías', 'BAT', 'Batería', 170, 'A2-04'],
        ['Puertos y conectores', 'PUE', 'Placa de carga', 90, 'A3-03'],
        ['Tapas y carcasas', 'TAP', 'Tapa trasera', 110, 'A6-02'],
        ['Cámaras y bocinas', 'CAM', 'Cámara trasera principal', 260, 'A4-03'],
        ['Cámaras y bocinas', 'ALT', 'Altavoz inferior', 60, 'A4-04'],
        ['Flex y botones', 'FLX', 'Flex de encendido y volumen', 70, 'A5-03'],
    ];

    /** Tablets: [marca, código, modelo, nivel] */
    private const TABLETS = [
        ['Samsung', 'TA7L', 'Galaxy Tab A7 Lite', 1], ['Samsung', 'TA9', 'Galaxy Tab A9', 2], ['Samsung', 'TS6L', 'Galaxy Tab S6 Lite', 2],
        ['Apple', 'IPAD10', 'iPad 10 (10.9")', 3], ['Apple', 'IPADA5', 'iPad Air 5', 4],
        ['Lenovo', 'TM8', 'Tab M8', 1], ['Lenovo', 'TM11', 'Tab M11', 2], ['Lenovo', 'TP11', 'Tab P11', 2],
        ['Xiaomi', 'RPADSE', 'Redmi Pad SE', 2], ['Huawei', 'MPT10S', 'MatePad T10s', 1],
    ];

    private const TABLET_PARTS = [
        ['Pantallas', 'PAN', 'Pantalla completa', 650, 'A1-06'],
        ['Baterías', 'BAT', 'Batería', 320, 'A2-05'],
        ['Puertos y conectores', 'PUE', 'Placa de carga', 120, 'A3-04'],
        ['Flex y botones', 'FLX', 'Flex de encendido y volumen', 90, 'A5-04'],
    ];

    /** Laptops: [marca, código, modelo, nivel] */
    private const LAPTOPS = [
        ['HP', 'HP15DW', 'HP 15-dw', 1], ['HP', 'HP15FD', 'HP 15-fd', 2], ['HP', 'HP250G8', 'HP 250 G8', 1], ['HP', 'VIC15', 'Victus 15', 3],
        ['Dell', 'INS3511', 'Inspiron 3511', 1], ['Dell', 'INS3520', 'Inspiron 3520', 2], ['Dell', 'LAT5420', 'Latitude 5420', 2],
        ['Lenovo', 'IP314ITL6', 'IdeaPad 3 14ITL6', 1], ['Lenovo', 'V15G2', 'V15 G2', 1], ['Lenovo', 'TPE14', 'ThinkPad E14', 2], ['Lenovo', 'LEG5', 'Legion 5', 3],
        ['Acer', 'A515', 'Aspire 5 A515', 2], ['Acer', 'A315', 'Aspire 3 A315', 1], ['Acer', 'NIT5', 'Nitro 5', 3],
        ['Asus', 'X515', 'VivoBook 15 X515', 1], ['Asus', 'TUFF15', 'TUF Gaming F15', 3],
    ];

    private const LAPTOP_PARTS = [
        ['Pantallas de laptop', 'PAN', 'Pantalla', 980, 'B1-03'],
        ['Baterías de laptop', 'BAT', 'Batería', 520, 'B3-03'],
        ['Teclados y touchpads de laptop', 'TEC', 'Teclado en español', 300, 'B5-02'],
        ['Ventiladores y disipadores', 'VEN', 'Ventilador', 160, 'B6-03'],
        ['Tapas y carcasas', 'BIS', 'Bisagras (par)', 160, 'B4-02'],
        ['Puertos y conectores', 'JDC', 'Jack de carga DC', 60, 'A3-05'],
    ];

    /** Consolas y smartwatch: [categoría, SKU, nombre, marca, compatible con, costo, ubicación] */
    private const OTHER_PARTS = [
        ['Refacciones de consola', 'VEN-PS5', 'Ventilador PlayStation 5', 'Sony', 'PlayStation 5, PlayStation 5 Digital', 380, 'C6-01'],
        ['Refacciones de consola', 'FTE-PS5', 'Fuente de poder PlayStation 5 (ADP-400DR)', 'Sony', 'PlayStation 5', 900, 'C6-01'],
        ['Refacciones de consola', 'LEC-PS5', 'Lector óptico PlayStation 5 (KEM-500A)', 'Sony', 'PlayStation 5', 1100, 'C6-01'],
        ['Refacciones de consola', 'FTE-PS4S', 'Fuente de poder PlayStation 4 Slim (ADP-160ER)', 'Sony', 'PlayStation 4 Slim', 520, 'C6-02'],
        ['Refacciones de consola', 'HDMI-PS4', 'Puerto HDMI PlayStation 4 / 4 Slim / Pro', 'Sony', 'PlayStation 4, PlayStation 4 Slim, PlayStation 4 Pro', 50, 'C6-02'],
        ['Refacciones de consola', 'VEN-XSS', 'Ventilador Xbox Series S', 'Microsoft', 'Xbox Series S', 420, 'C6-03'],
        ['Refacciones de consola', 'HDMI-XSX', 'Puerto HDMI Xbox Series X / S', 'Microsoft', 'Xbox Series X, Xbox Series S', 90, 'C6-03'],
        ['Refacciones de consola', 'FTE-XONES', 'Fuente interna Xbox One S', 'Microsoft', 'Xbox One S', 650, 'C6-03'],
        ['Refacciones de consola', 'PAN-SWOLED', 'Pantalla OLED Nintendo Switch OLED', 'Nintendo', 'Switch OLED', 1300, 'C6-04'],
        ['Refacciones de consola', 'PAN-SWLITE', 'Pantalla LCD Nintendo Switch Lite', 'Nintendo', 'Switch Lite', 520, 'C6-04'],
        ['Refacciones de consola', 'VEN-SW', 'Ventilador Nintendo Switch / OLED', 'Nintendo', 'Switch (HAC-001), Switch OLED', 160, 'C6-04'],
        ['Refacciones de consola', 'LEC-SWSD', 'Lector de tarjeta de juego Nintendo Switch', 'Nintendo', 'Switch (HAC-001), Switch OLED, Switch Lite', 190, 'C6-04'],
        ['Refacciones de consola', 'BAT-DS4', 'Batería control DualShock 4', 'Sony', 'DualShock 4', 90, 'C6-05'],
        ['Refacciones de consola', 'BAT-DS5', 'Batería control DualSense (PS5)', 'Sony', 'DualSense (PS5)', 150, 'C6-05'],
        ['Refacciones de consola', 'GAT-DS5', 'Gatillos adaptativos R2/L2 DualSense', 'Sony', 'DualSense (PS5)', 80, 'C6-05'],
        ['Refacciones de consola', 'BAT-JOYCON', 'Batería Joy-Con', 'Nintendo', 'Joy-Con izquierdo, Joy-Con derecho', 110, 'C6-05'],
        ['Refacciones de smartwatch', 'BAT-AW7', 'Batería Apple Watch Series 7 45 mm', 'Apple', 'Apple Watch Series 7', 260, 'C7-01'],
        ['Refacciones de smartwatch', 'PAN-AW7', 'Pantalla Apple Watch Series 7 45 mm', 'Apple', 'Apple Watch Series 7', 1600, 'C7-01'],
        ['Refacciones de smartwatch', 'BAT-AW8', 'Batería Apple Watch Series 8 45 mm', 'Apple', 'Apple Watch Series 8', 290, 'C7-01'],
        ['Refacciones de smartwatch', 'PAN-AWSE', 'Pantalla Apple Watch SE 44 mm', 'Apple', 'Apple Watch SE', 1200, 'C7-01'],
        ['Refacciones de smartwatch', 'BAT-GW5', 'Batería Galaxy Watch 5 44 mm', 'Samsung', 'Galaxy Watch 5', 230, 'C7-02'],
        ['Refacciones de smartwatch', 'PAN-GW4', 'Pantalla Galaxy Watch 4 44 mm', 'Samsung', 'Galaxy Watch 4', 980, 'C7-02'],
        ['Refacciones de smartwatch', 'BAT-GT3', 'Batería Huawei Watch GT 3', 'Huawei', 'Watch GT 3', 210, 'C7-02'],
        ['Refacciones de audio', 'BAT-APP2', 'Batería AirPods Pro 2 (audífono)', 'Apple', 'AirPods Pro 2', 140, 'C8-01'],
        ['Refacciones de audio', 'BAT-FLIP5', 'Batería JBL Flip 5', 'JBL', 'Flip 5', 220, 'C8-01'],
        ['Refacciones de audio', 'BAT-CHG5', 'Batería JBL Charge 5', 'JBL', 'Charge 5', 280, 'C8-01'],
        ['Refacciones de audio', 'PUE-FLIP5', 'Puerto de carga USB-C JBL Flip 5 / Charge 5', 'JBL', 'Flip 5, Charge 5', 60, 'C8-01'],
        ['Refacciones de audio', 'ALM-WH1000', 'Almohadillas Sony WH-1000XM4', 'Sony', 'WH-1000XM4', 120, 'C8-02'],
        ['Refacciones de impresora', 'CAB-EPL3150', 'Cabezal de impresión Epson L3150 / L3250', 'Epson', 'L3150, L3250', 950, 'C9-01'],
        ['Refacciones de impresora', 'ALM-EPSON', 'Almohadilla de purga Epson serie L', 'Epson', 'L3150, L3250, L4260, L5290', 120, 'C9-01'],
        ['Refacciones de impresora', 'RDL-HP415', 'Rodillo de arrastre HP Ink Tank 415', 'HP', 'Ink Tank 415, Smart Tank 515', 140, 'C9-01'],
        ['Refacciones de impresora', 'CAB-CANG3110', 'Cabezal Canon Pixma G3110 (negro)', 'Canon', 'Pixma G3110, Pixma G4110', 780, 'C9-01'],
    ];

    /**
     * Accesorios y consumibles: [categoría, SKU, nombre, marca, compatible con, costo, precio, existencias, ubicación, proveedor]
     * El proveedor es el índice en SUPPLIERS.
     */
    private const COUNTER_ITEMS = [
        ['Cables y cargadores', 'CAB-C-C-2M', 'Cable USB-C a USB-C 2 m 60 W', 'Ugreen', 'Universal USB-C', 70, 199, 15, 'M2-04', 4],
        ['Cables y cargadores', 'CAB-A-L-1M', 'Cable USB-A a Lightning 1 m', 'Genérica', 'iPhone 5 a 14', 40, 129, 20, 'M2-04', 4],
        ['Cables y cargadores', 'CAB-MICRO-1M', 'Cable USB-A a Micro USB 1 m', 'Genérica', 'Celulares y bocinas con Micro USB', 25, 79, 25, 'M2-04', 4],
        ['Cables y cargadores', 'CAR-35W-APL', 'Cargador Apple 35 W doble USB-C', 'Apple', 'iPhone, iPad, MacBook Air', 650, 1199, 4, 'M2-05', 4],
        ['Cables y cargadores', 'CAR-33W-XIA', 'Cargador Xiaomi 33 W USB-A', 'Xiaomi', 'Redmi y Poco con carga rápida', 140, 349, 8, 'M2-05', 4],
        ['Cables y cargadores', 'CAR-INAL-15W', 'Cargador inalámbrico 15 W', 'Genérica', 'Celulares con carga Qi', 150, 399, 6, 'M2-05', 4],
        ['Cables y cargadores', 'CAR-MAGSAFE', 'Cargador MagSafe 15 W', 'Genérica', 'iPhone 12 a 16', 180, 449, 6, 'M2-05', 4],
        ['Fundas y micas', 'MIC-A15', 'Mica de cristal templado Galaxy A15', 'Genérica', 'Galaxy A15', 15, 99, 20, 'M1-03', 4],
        ['Fundas y micas', 'MIC-A25', 'Mica de cristal templado Galaxy A25', 'Genérica', 'Galaxy A25', 15, 99, 20, 'M1-03', 4],
        ['Fundas y micas', 'MIC-G24', 'Mica de cristal templado Moto G24', 'Genérica', 'Moto G24', 15, 99, 15, 'M1-03', 4],
        ['Fundas y micas', 'MIC-R13C', 'Mica de cristal templado Redmi 13C', 'Genérica', 'Redmi 13C', 15, 99, 15, 'M1-03', 4],
        ['Fundas y micas', 'MIC-IP16', 'Mica de cristal templado iPhone 16', 'Genérica', 'iPhone 16', 20, 149, 12, 'M1-03', 4],
        ['Fundas y micas', 'MIC-CAM-IP15', 'Protector de cámara iPhone 15 Pro', 'Genérica', 'iPhone 15 Pro', 18, 129, 10, 'M1-03', 4],
        ['Fundas y micas', 'FUN-A15-TRA', 'Funda transparente Galaxy A15', 'Genérica', 'Galaxy A15', 25, 149, 12, 'M1-04', 4],
        ['Fundas y micas', 'FUN-G24-RUD', 'Funda uso rudo Moto G24', 'Genérica', 'Moto G24', 40, 199, 10, 'M1-04', 4],
        ['Fundas y micas', 'FUN-RN13-TRA', 'Funda transparente Redmi Note 13', 'Genérica', 'Redmi Note 13', 25, 149, 12, 'M1-04', 4],
        ['Fundas y micas', 'FUN-IP16-MS', 'Funda MagSafe iPhone 16', 'Genérica', 'iPhone 16', 70, 299, 8, 'M1-04', 4],
        ['Protectores y estuches de tablet', 'FUN-IPAD10', 'Funda Smart Folio iPad 10', 'Genérica', 'iPad 10 (10.9")', 120, 349, 5, 'M1-05', 4],
        ['Protectores y estuches de tablet', 'FUN-TABA9', 'Funda tipo libro Galaxy Tab A9', 'Genérica', 'Galaxy Tab A9', 90, 299, 5, 'M1-05', 4],
        ['Protectores y estuches de tablet', 'MIC-TABM11', 'Mica de cristal templado Lenovo Tab M11', 'Genérica', 'Tab M11', 40, 179, 6, 'M1-05', 4],
        ['Audífonos', 'AUD-EARPODS', 'Audífonos EarPods USB-C', 'Apple', 'iPhone 15, iPad con USB-C', 280, 499, 6, 'M3-02', 4],
        ['Audífonos', 'AUD-BUDS-ESS', 'Audífonos Redmi Buds Essential', 'Xiaomi', 'Universal Bluetooth', 220, 449, 6, 'M3-02', 4],
        ['Bocinas', 'BOC-GO3', 'Bocina JBL Go 3', 'JBL', 'Universal Bluetooth', 480, 899, 4, 'M4-04', 4],
        ['Bocinas', 'BOC-FLIP6', 'Bocina JBL Flip 6', 'JBL', 'Universal Bluetooth', 1600, 2599, 2, 'M4-04', 4],
        ['Memorias y USB', 'MSD-256', 'Memoria microSD 256 GB clase 10', 'Kingston', 'Celulares, consolas, cámaras', 320, 599, 6, 'M7-03', 4],
        ['Memorias y USB', 'USB-C-128', 'Memoria USB-C / USB-A 128 GB', 'SanDisk', 'Celulares y laptops', 230, 449, 6, 'M7-03', 4],
        ['Mouses y teclados', 'TEC-INAL-COMBO', 'Teclado y mouse inalámbricos', 'Logitech', 'PC, laptop', 380, 699, 4, 'M5-03', 4],
        ['Smartwatch y correas', 'COR-GW-SIL', 'Correa de silicón Galaxy Watch 20 mm', 'Genérica', 'Galaxy Watch 4, 5 y 6', 40, 199, 8, 'M9-02', 4],
        ['Smartwatch y correas', 'CAR-AW', 'Cargador magnético Apple Watch', 'Genérica', 'Apple Watch (todas las series)', 90, 299, 6, 'M9-02', 4],
        ['Gaming y streaming', 'GAM-GRIP', 'Grip para Joy-Con', 'Genérica', 'Nintendo Switch Joy-Con', 60, 199, 6, 'M11-02', 4],
        ['Gaming y streaming', 'GAM-BASE-DS4', 'Base de carga doble DualShock 4', 'Genérica', 'DualShock 4', 120, 349, 4, 'M11-02', 4],
        ['Gaming y streaming', 'GAM-CAP-HDMI', 'Capturadora de video HDMI a USB', 'Genérica', 'Consolas, cámaras, PC', 180, 449, 3, 'M11-02', 4],
        ['Gaming y streaming', 'GAM-ARO-LUZ', 'Aro de luz LED 10" con tripié', 'Genérica', 'Celulares, streaming', 160, 399, 4, 'M11-02', 4],
        ['Redes y conectividad', 'RED-ROUTER', 'Router Wi-Fi 6 doble banda', 'TP-Link', 'Hogar y oficina', 780, 1299, 2, 'M10-03', 4],
        ['Consumibles de taller', 'CON-ISOP-1L', 'Alcohol isopropílico 99 % 1 L', 'Genérica', 'Limpieza de placas', 120, 260, 6, 'T1-04', 5],
        ['Consumibles de taller', 'CON-PASTA-MX4', 'Pasta térmica MX-4 4 g', 'Arctic', 'CPU, GPU, consolas', 90, 220, 8, 'T1-04', 5],
        ['Consumibles de taller', 'CON-PAD-TERM', 'Pads térmicos 1 mm (paquete)', 'Genérica', 'Consolas y laptops', 70, 180, 6, 'T1-04', 5],
        ['Consumibles de taller', 'CON-CINTA-DS', 'Cinta doble cara para baterías (rollo)', 'Genérica', 'Celulares y tablets', 30, 90, 10, 'T1-04', 5],
        ['Consumibles de taller', 'CON-SOLD-PAS', 'Pasta para soldar de baja temperatura', 'Mechanic', 'Microsoldadura', 110, 250, 5, 'T1-05', 5],
        ['Herramientas de taller', 'HER-DESARM', 'Kit de desarmadores de precisión 25 piezas', 'Genérica', 'Celulares, laptops, consolas', 180, 399, 4, 'T2-01', 5],
        ['Herramientas de taller', 'HER-ESPATULA', 'Espátulas y púas de apertura (kit)', 'Genérica', 'Celulares y tablets', 40, 120, 10, 'T2-01', 5],
        ['Herramientas de taller', 'HER-VENTOSA', 'Ventosa para pantallas', 'Genérica', 'Celulares y tablets', 25, 90, 10, 'T2-01', 5],
        ['Herramientas de taller', 'HER-PINZAS', 'Pinzas antiestáticas (juego de 6)', 'Genérica', 'Taller', 70, 180, 5, 'T2-01', 5],
        ['Herramientas de taller', 'HER-USB-TEST', 'Medidor de voltaje y corriente USB-C', 'Genérica', 'Diagnóstico de carga', 160, 349, 3, 'T2-02', 5],
    ];

    /** Precio de venta por nivel (multiplica el costo base de la pieza). */
    private const TIER_FACTOR = [1 => 0.7, 2 => 1.0, 3 => 1.8, 4 => 3.2];

    private InventoryService $inventory;

    private User $by;

    /** @var array<string, Category> */
    private array $categories = [];

    /** @var array<int, int> índice de SUPPLIERS → id */
    private array $suppliers = [];

    private int $created = 0;

    public function run(InventoryService $inventory): void
    {
        $by = User::query()
            ->where('is_active', true)
            ->whereHas('role', fn ($q) => $q->whereIn('slug', [Role::SUPER_ADMIN, 'admin']))
            ->orderBy('id')
            ->first();

        if (! $by) {
            $this->command?->error('No hay Super usuario ni administrador activo: corre primero UsuariosPruebaSeeder o SuperUsuarioSeeder.');

            return;
        }

        $this->inventory = $inventory;
        $this->by = $by;

        foreach (self::SUPPLIERS as $i => [$name, $contact, $phone, $email, $rfc, $credit, $notes]) {
            $this->suppliers[$i] = Supplier::firstOrCreate(['name' => $name], [
                'contact_name' => $contact, 'phone' => $phone, 'email' => $email, 'rfc' => $rfc,
                'credit_days' => $credit, 'notes' => $notes, 'is_active' => true,
            ])->id;
        }

        foreach (self::CATEGORIES as [$name, $type]) {
            Category::firstOrCreate(['name' => $name], ['type' => $type]);
        }
        $this->categories = Category::query()->get()->keyBy('name')->all();

        // Refacciones por modelo
        foreach ([[self::PHONES, self::PHONE_PARTS, 0, 1], [self::TABLETS, self::TABLET_PARTS, 0, 1], [self::LAPTOPS, self::LAPTOP_PARTS, 2, 2]] as [$devices, $parts, $supplier, $min]) {
            foreach ($devices as [$brand, $code, $model, $tier]) {
                foreach ($parts as [$category, $prefix, $partName, $baseCost, $location]) {
                    $sku = "{$prefix}-{$code}";
                    $cost = round($baseCost * self::TIER_FACTOR[$tier], -1);
                    // Samsung y Motorola de gama media/alta vienen del proveedor de originales
                    $supplierIndex = $supplier === 0 && in_array($brand, ['Samsung', 'Motorola'], true) && $tier >= 2 ? 1 : $supplier;
                    $this->product($category, $sku, "{$partName} {$this->fullModel($brand, $model)}", $brand, $model,
                        $cost, $this->price($cost), $this->stockFor($sku), $min, false, $location, $supplierIndex);
                }
            }
        }

        foreach (self::OTHER_PARTS as [$category, $sku, $name, $brand, $compatible, $cost, $location]) {
            $supplierIndex = $category === 'Refacciones de consola' ? 3 : 0;
            $this->product($category, $sku, $name, $brand, $compatible, $cost, $this->price($cost), $this->stockFor($sku), 1, false, $location, $supplierIndex);
        }

        foreach (self::COUNTER_ITEMS as [$category, $sku, $name, $brand, $compatible, $cost, $price, $stock, $location, $supplierIndex]) {
            $isConsumable = ($this->categories[$category]->type ?? null) === 'consumable';
            $this->product($category, $sku, $name, $brand, $compatible, $cost, $price, $stock, 2, ! $isConsumable, $location, $supplierIndex, true);
        }

        // Los productos del catálogo base que no tienen proveedor toman uno según su categoría
        $this->assignSuppliersToBaseCatalog();

        $this->command?->info("Catálogo ampliado: {$this->created} productos agregados, ".count(self::SUPPLIERS).' proveedores y '.count(self::CATEGORIES).' categorías nuevas.');
    }

    private function product(string $category, string $sku, string $name, string $brand, string $compatible, float $cost, float $price, int $stock, int $min, bool $counter, string $location, int $supplierIndex, bool $barcode = false): void
    {
        if (Product::where('sku', $sku)->exists()) {
            return;
        }

        $categoryModel = $this->categories[$category];

        DB::transaction(function () use ($categoryModel, $sku, $name, $brand, $compatible, $cost, $price, $stock, $min, $counter, $location, $supplierIndex, $barcode) {
            $product = Product::create([
                'category_id' => $categoryModel->id,
                'supplier_id' => $this->suppliers[$supplierIndex] ?? null,
                'sku' => $sku,
                'barcode' => $barcode ? $this->barcode($sku) : null,
                'name' => mb_substr($name, 0, 150),
                'brand' => $brand,
                'compatible_with' => mb_substr($compatible, 0, 150),
                'type' => $categoryModel->type,
                'sellable_at_counter' => $counter,
                'usable_in_workshop' => true,
                'purchase_price' => $cost,
                'sale_price' => $price,
                'stock' => 0,
                'min_stock' => $min,
                'location' => $location,
                'is_active' => true,
            ]);

            if ($stock > 0) {
                $this->inventory->move($product->id, 'stock_in', $stock, $this->by, 'Inventario inicial (catálogo de pruebas)');
            }
        });

        $this->created++;
    }

    /** "Galaxy A15" ya trae la marca implícita; "A17" de Oppo se nombra "Oppo A17". */
    private function fullModel(string $brand, string $model): string
    {
        $implicit = ['Apple', 'Samsung', 'Motorola', 'Xiaomi', 'Honor'];

        return in_array($brand, $implicit, true) ? $model : "{$brand} {$model}";
    }

    /** Precio al público: el costo más ~85 %, redondeado a la decena (termina en 9). */
    private function price(float $cost): float
    {
        return max(99, round($cost * 1.85, -1) - 1);
    }

    /** Existencias fijas por SKU (0 a 5): cerca de 1 de cada 6 piezas queda sin existencias. */
    private function stockFor(string $sku): int
    {
        return crc32($sku) % 6;
    }

    /** Código de barras EAN-13 de prueba (prefijo 750 de México) a partir del SKU. */
    private function barcode(string $sku): ?string
    {
        $digits = '750'.str_pad((string) (crc32($sku) % 1_000_000_000), 9, '0', STR_PAD_LEFT);
        $sum = 0;
        foreach (str_split($digits) as $i => $d) {
            $sum += (int) $d * ($i % 2 === 0 ? 1 : 3);
        }
        $code = $digits.((10 - $sum % 10) % 10);

        return Product::where('barcode', $code)->exists() ? null : $code;
    }

    private function assignSuppliersToBaseCatalog(): void
    {
        $byCategory = [
            'Pantallas' => 0, 'Baterías' => 0, 'Puertos y conectores' => 0, 'Cámaras y bocinas' => 0, 'Flex y botones' => 0,
            'Tapas y carcasas' => 0, 'Placas y componentes' => 0,
            'Pantallas de laptop' => 2, 'Baterías de laptop' => 2, 'Teclados y touchpads de laptop' => 2, 'Almacenamiento' => 2,
            'Memoria RAM' => 2, 'Fuentes de poder' => 2, 'Ventiladores y disipadores' => 2, 'Tarjetas y tiras LED de TV' => 2,
            'Refacciones de consola' => 3, 'Consumibles de taller' => 5,
        ];

        foreach ($this->categories as $name => $category) {
            $index = $byCategory[$name] ?? ($category->type === 'accessory' ? 4 : null);
            if ($index !== null) {
                Product::where('category_id', $category->id)->whereNull('supplier_id')->update(['supplier_id' => $this->suppliers[$index]]);
            }
        }
    }
}
