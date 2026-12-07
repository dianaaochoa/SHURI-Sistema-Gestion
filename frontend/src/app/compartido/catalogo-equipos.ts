/**
 * Catálogo de equipos para la recepción (C5.1): por cada tipo de equipo, sus marcas y los modelos
 * más comunes de cada marca. Solo son sugerencias: la cajera puede escribir cualquier tipo, marca
 * o modelo que no esté en la lista.
 *
 * Los nombres de modelo coinciden con los de las refacciones del inventario (p. ej. "Galaxy A54",
 * "Redmi Note 12", "IdeaPad 3 15IAU7") para que el asistente de IA encuentre las piezas compatibles.
 */
export interface TipoEquipo {
  nombre: string;
  /** Marca → modelos */
  marcas: Record<string, string[]>;
}

export const CATALOGO_EQUIPOS: TipoEquipo[] = [
  {
    nombre: 'Teléfono celular',
    marcas: {
      Apple: [
        'iPhone 7', 'iPhone 7 Plus', 'iPhone 8', 'iPhone 8 Plus', 'iPhone X', 'iPhone XR', 'iPhone XS', 'iPhone XS Max',
        'iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max', 'iPhone SE (2020)', 'iPhone SE (2022)',
        'iPhone 12', 'iPhone 12 mini', 'iPhone 12 Pro', 'iPhone 12 Pro Max', 'iPhone 13', 'iPhone 13 mini', 'iPhone 13 Pro', 'iPhone 13 Pro Max',
        'iPhone 14', 'iPhone 14 Plus', 'iPhone 14 Pro', 'iPhone 14 Pro Max', 'iPhone 15', 'iPhone 15 Plus', 'iPhone 15 Pro', 'iPhone 15 Pro Max',
        'iPhone 16', 'iPhone 16 Plus', 'iPhone 16 Pro', 'iPhone 16 Pro Max',
      ],
      Samsung: [
        'Galaxy A03', 'Galaxy A04', 'Galaxy A05', 'Galaxy A10', 'Galaxy A12', 'Galaxy A13', 'Galaxy A14', 'Galaxy A15', 'Galaxy A16',
        'Galaxy A20', 'Galaxy A21s', 'Galaxy A22', 'Galaxy A23', 'Galaxy A24', 'Galaxy A25', 'Galaxy A30', 'Galaxy A32', 'Galaxy A33',
        'Galaxy A34', 'Galaxy A35', 'Galaxy A50', 'Galaxy A51', 'Galaxy A52', 'Galaxy A53', 'Galaxy A54', 'Galaxy A55', 'Galaxy A71', 'Galaxy A72',
        'Galaxy S10', 'Galaxy S20', 'Galaxy S20 FE', 'Galaxy S21', 'Galaxy S21 FE', 'Galaxy S21 Ultra', 'Galaxy S22', 'Galaxy S22 Ultra',
        'Galaxy S23', 'Galaxy S23 FE', 'Galaxy S23 Ultra', 'Galaxy S24', 'Galaxy S24 Ultra', 'Galaxy Note 10', 'Galaxy Note 20 Ultra',
        'Galaxy Z Flip 4', 'Galaxy Z Flip 5', 'Galaxy Z Fold 4', 'Galaxy Z Fold 5', 'Galaxy M14', 'Galaxy M34',
      ],
      Motorola: [
        'Moto E7', 'Moto E13', 'Moto E20', 'Moto E22', 'Moto E32', 'Moto E40', 'Moto G8', 'Moto G9 Play', 'Moto G20', 'Moto G22',
        'Moto G23', 'Moto G24', 'Moto G30', 'Moto G31', 'Moto G32', 'Moto G42', 'Moto G52', 'Moto G53', 'Moto G54', 'Moto G60',
        'Moto G72', 'Moto G73', 'Moto G84', 'Moto G85', 'Moto G100', 'Moto G Stylus', 'Edge 20', 'Edge 30', 'Edge 40', 'Edge 40 Neo', 'Edge 50 Pro',
        'Razr 40', 'Razr 40 Ultra',
      ],
      Xiaomi: [
        'Redmi 9', 'Redmi 9A', 'Redmi 9C', 'Redmi 10', 'Redmi 10C', 'Redmi 12', 'Redmi 12C', 'Redmi 13C', 'Redmi A2', 'Redmi A3',
        'Redmi Note 8', 'Redmi Note 9', 'Redmi Note 10', 'Redmi Note 10 Pro', 'Redmi Note 11', 'Redmi Note 11 Pro', 'Redmi Note 12',
        'Redmi Note 12 Pro', 'Redmi Note 13', 'Redmi Note 13 Pro', 'Poco X3 Pro', 'Poco X4 Pro', 'Poco X5', 'Poco X5 Pro', 'Poco X6',
        'Poco F5', 'Poco M5', 'Xiaomi 11T', 'Xiaomi 12', 'Xiaomi 13T', 'Xiaomi 14',
      ],
      Huawei: ['P20 Lite', 'P30', 'P30 Lite', 'P40 Lite', 'Y6', 'Y7', 'Y9', 'Y9 Prime', 'Nova 9', 'Nova 10', 'Nova 11', 'Mate 20 Lite'],
      Honor: ['Honor X6', 'Honor X7', 'Honor X8', 'Honor X8a', 'Honor X9a', 'Honor 70', 'Honor 90', 'Honor Magic 5 Lite', 'Honor Magic 6 Lite'],
      Oppo: ['A15', 'A16', 'A17', 'A38', 'A54', 'A57', 'A58', 'A77', 'A78', 'A79', 'Reno 7', 'Reno 8', 'Reno 10', 'Reno 11'],
      Realme: ['C11', 'C21Y', 'C25', 'C30', 'C33', 'C35', 'C53', 'C55', 'C67', 'Realme 10', 'Realme 11', 'Realme 11 Pro', 'Realme 12 Pro'],
      Vivo: ['Y12', 'Y15', 'Y16', 'Y17s', 'Y20', 'Y21', 'Y22', 'Y35', 'Y36', 'V25', 'V27', 'V29'],
      ZTE: ['Blade A31', 'Blade A51', 'Blade A52', 'Blade A53', 'Blade A54', 'Blade A72', 'Blade V40', 'Blade V50'],
      Google: ['Pixel 6', 'Pixel 6a', 'Pixel 7', 'Pixel 7a', 'Pixel 8', 'Pixel 8 Pro'],
      OnePlus: ['Nord CE 3 Lite', 'Nord N20', 'Nord N30', 'OnePlus 10 Pro', 'OnePlus 11', 'OnePlus 12'],
      Nokia: ['C12', 'C21 Plus', 'C22', 'C32', 'G21', 'G22', 'G42'],
      Infinix: ['Hot 20', 'Hot 30', 'Hot 40', 'Note 30', 'Smart 7', 'Smart 8'],
      Tecno: ['Spark 10', 'Spark 20', 'Camon 20', 'Pova 5'],
    },
  },
  {
    nombre: 'Tablet',
    marcas: {
      Apple: ['iPad 7 (10.2")', 'iPad 8 (10.2")', 'iPad 9 (10.2")', 'iPad 10 (10.9")', 'iPad Air 4', 'iPad Air 5', 'iPad mini 5', 'iPad mini 6', 'iPad Pro 11"', 'iPad Pro 12.9"'],
      Samsung: ['Galaxy Tab A7', 'Galaxy Tab A7 Lite', 'Galaxy Tab A8', 'Galaxy Tab A9', 'Galaxy Tab A9+', 'Galaxy Tab S6 Lite', 'Galaxy Tab S7', 'Galaxy Tab S7 FE', 'Galaxy Tab S8', 'Galaxy Tab S9 FE'],
      Lenovo: ['Tab M8', 'Tab M9', 'Tab M10 HD TB-X306F', 'Tab M10 Plus', 'Tab M10 Plus 3.ª gen', 'Tab M11', 'Tab P11', 'Tab P11 Plus', 'Yoga Tab 11'],
      Huawei: ['MatePad T8', 'MatePad T10', 'MatePad T10s', 'MatePad 11', 'MatePad SE'],
      Xiaomi: ['Redmi Pad', 'Redmi Pad SE', 'Xiaomi Pad 5', 'Xiaomi Pad 6'],
      Amazon: ['Fire 7', 'Fire HD 8', 'Fire HD 10'],
      Alcatel: ['Tab 1T 7"', 'Tab 3T 10"'],
      Honor: ['Pad X8', 'Pad X9'],
    },
  },
  {
    nombre: 'Laptop',
    marcas: {
      HP: ['HP 14-dq', 'HP 15-dw', 'HP 15-ef', 'HP 15-fd', 'HP 240 G8', 'HP 250 G8', 'HP 250 G9', 'Pavilion 14', 'Pavilion 15', 'Pavilion x360', 'Victus 15', 'Omen 16', 'EliteBook 840 G5', 'ProBook 440 G8'],
      Dell: ['Inspiron 3501', 'Inspiron 3511', 'Inspiron 3520', 'Inspiron 5502', 'Inspiron 5515', 'Inspiron 15 3000', 'Vostro 3400', 'Vostro 3510', 'Latitude 5420', 'Latitude 7490', 'XPS 13', 'G15 5520'],
      Lenovo: ['IdeaPad 1 14IGL7', 'IdeaPad 3 14ITL6', 'IdeaPad 3 15IAU7', 'IdeaPad 3 15ITL6', 'IdeaPad 5 14ALC05', 'IdeaPad Gaming 3', 'IdeaPad 320', 'IdeaPad 330', 'ThinkPad E14', 'ThinkPad T480', 'ThinkPad T14', 'V14 G2', 'V15 G2', 'Legion 5', 'Yoga 7'],
      Acer: ['Aspire 3 A315', 'Aspire 5 A515', 'Aspire 7', 'Aspire Vero', 'Swift 3', 'Swift Go', 'Nitro 5', 'Predator Helios 300', 'Extensa 15'],
      Asus: ['VivoBook 15 X515', 'VivoBook 14', 'VivoBook Go 15', 'ZenBook 14', 'TUF Gaming F15', 'TUF Gaming A15', 'ROG Strix G15', 'ExpertBook B1'],
      Apple: ['MacBook Air A1466', 'MacBook Air M1 A2337', 'MacBook Air M2 A2681', 'MacBook Pro 13" A1708', 'MacBook Pro 13" M1 A2338', 'MacBook Pro 14" M1 Pro'],
      Huawei: ['MateBook D14', 'MateBook D15', 'MateBook 14'],
      MSI: ['Modern 14', 'Modern 15', 'GF63 Thin', 'Katana GF66', 'Cyborg 15'],
      Samsung: ['Galaxy Book 2', 'Galaxy Book 3', 'Chromebook 4'],
      Gateway: ['Ultra Slim 14', 'Ultra Slim 15'],
    },
  },
  {
    nombre: 'Computadora de escritorio',
    marcas: {
      HP: ['ProDesk 400 G6', 'EliteDesk 800 G4', 'All-in-One 24', 'Pavilion Desktop TP01', 'Victus 15L'],
      Dell: ['OptiPlex 3070', 'OptiPlex 7070', 'Vostro 3681', 'Inspiron 3880', 'Inspiron 24 AIO'],
      Lenovo: ['ThinkCentre M70q', 'ThinkCentre M720s', 'IdeaCentre 3', 'IdeaCentre AIO 3'],
      Acer: ['Aspire TC', 'Aspire C24 AIO', 'Veriton'],
      Apple: ['iMac 21.5"', 'iMac 24" M1', 'Mac mini M1', 'Mac mini M2'],
      'Armada (genérica)': ['PC gamer', 'PC de oficina', 'Mini PC'],
    },
  },
  {
    nombre: 'Smartwatch',
    marcas: {
      Apple: ['Apple Watch Series 5', 'Apple Watch Series 6', 'Apple Watch SE', 'Apple Watch Series 7', 'Apple Watch Series 8', 'Apple Watch Series 9', 'Apple Watch Ultra'],
      Samsung: ['Galaxy Watch 4', 'Galaxy Watch 5', 'Galaxy Watch 6', 'Galaxy Watch Active 2'],
      Huawei: ['Watch GT 2', 'Watch GT 3', 'Watch GT 4', 'Band 8'],
      Xiaomi: ['Mi Band 6', 'Mi Band 7', 'Smart Band 8', 'Redmi Watch 3'],
      Amazfit: ['Bip 3', 'Bip 5', 'GTS 4 Mini', 'GTR 4'],
      Garmin: ['Forerunner 55', 'Venu Sq 2', 'Vivoactive 5'],
    },
  },
  {
    nombre: 'Consola',
    marcas: {
      Nintendo: ['Switch (HAC-001)', 'Switch V2 (HAC-001(-01))', 'Switch OLED', 'Switch Lite', '3DS', '2DS XL', 'Wii U'],
      Sony: ['PlayStation 3', 'PlayStation 4', 'PlayStation 4 Slim', 'PlayStation 4 Pro', 'PlayStation 5', 'PlayStation 5 Digital', 'PlayStation 5 Slim', 'PS Vita'],
      Microsoft: ['Xbox 360', 'Xbox One', 'Xbox One S', 'Xbox One X', 'Xbox Series S', 'Xbox Series X'],
      Valve: ['Steam Deck'],
    },
  },
  {
    nombre: 'Control de consola',
    marcas: {
      Sony: ['DualShock 4', 'DualSense (PS5)', 'DualSense Edge'],
      Microsoft: ['Control Xbox One', 'Control Xbox Series', 'Control Xbox Elite 2'],
      Nintendo: ['Joy-Con izquierdo', 'Joy-Con derecho', 'Pro Controller'],
    },
  },
  {
    nombre: 'Audífonos',
    marcas: {
      Apple: ['AirPods 2', 'AirPods 3', 'AirPods Pro', 'AirPods Pro 2', 'AirPods Max'],
      Samsung: ['Galaxy Buds 2', 'Galaxy Buds 2 Pro', 'Galaxy Buds FE', 'Galaxy Buds Live'],
      Sony: ['WH-1000XM4', 'WH-1000XM5', 'WH-CH520', 'WF-1000XM4'],
      JBL: ['Tune 510BT', 'Tune 520BT', 'Tune 760NC', 'Wave Buds', 'Live 660NC'],
      Xiaomi: ['Redmi Buds 4', 'Redmi Buds 5', 'Redmi Buds Essential'],
      Beats: ['Studio 3', 'Solo 3', 'Studio Buds'],
      HyperX: ['Cloud II', 'Cloud Stinger'],
    },
  },
  {
    nombre: 'Bocina',
    marcas: {
      JBL: ['Flip 5', 'Flip 6', 'Charge 4', 'Charge 5', 'Go 3', 'Clip 4', 'PartyBox 110', 'Boombox 2'],
      Sony: ['SRS-XB13', 'SRS-XB23', 'SRS-XE200'],
      Bose: ['SoundLink Flex', 'SoundLink Micro', 'SoundLink Revolve'],
      Amazon: ['Echo Dot 4', 'Echo Dot 5', 'Echo Pop'],
      'Ultimate Ears': ['Boom 3', 'Wonderboom 3'],
      Steren: ['BOC-866', 'BOC-950'],
    },
  },
  {
    nombre: 'Pantalla / TV',
    marcas: {
      Samsung: ['UN32T4300', 'UN43AU7000', 'UN50CU7000', 'UN55AU7000', 'UN65CU7000'],
      LG: ['32LQ630B', '43UQ7500', '50UR8750', '55UQ7500', '65UR7300'],
      TCL: ['32S5400', '43S5400', '50P635', '55P735', '65P735'],
      Hisense: ['32A4H', '43A6H', '50A6H', '55A6K', '65A6K'],
      Sony: ['KD-43X75K', 'KD-50X77L', 'KD-55X80K'],
      Roku: ['Roku TV 32"', 'Roku TV 43"'],
      Philips: ['32PHD6927', '43PFD6917'],
    },
  },
  {
    nombre: 'Impresora',
    marcas: {
      HP: ['DeskJet 2775', 'Ink Tank 415', 'Smart Tank 515', 'LaserJet M111w'],
      Epson: ['L3150', 'L3250', 'L4260', 'L5290', 'L8050'],
      Canon: ['Pixma G3110', 'Pixma G4110', 'Pixma MG2510'],
      Brother: ['DCP-T420W', 'HL-1212W'],
    },
  },
];

/** Tipos de equipo para la lista del campo "Tipo". */
export const TIPOS_EQUIPO = CATALOGO_EQUIPOS.map((t) => t.nombre);

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/** Tipo del catálogo que corresponde a lo escrito ("celular", "Teléfono celular", "laptop"…). */
export function tipoDe(texto: string): TipoEquipo | null {
  const t = normalizar(texto);
  if (t.length < 3) return null;
  return CATALOGO_EQUIPOS.find((x) => normalizar(x.nombre) === t) ?? CATALOGO_EQUIPOS.find((x) => normalizar(x.nombre).includes(t) || t.includes(normalizar(x.nombre))) ?? null;
}

/** Marcas del tipo elegido; si el tipo no está en el catálogo, todas las marcas. */
export function marcasDe(tipo: string): string[] {
  const elegido = tipoDe(tipo);
  const marcas = elegido ? Object.keys(elegido.marcas) : CATALOGO_EQUIPOS.flatMap((x) => Object.keys(x.marcas));
  return [...new Set(marcas)].sort((a, b) => a.localeCompare(b, 'es'));
}

/** Modelos de la marca dentro del tipo elegido; sin tipo conocido, los de esa marca en todos los tipos. */
export function modelosDe(tipo: string, marca: string): string[] {
  const m = normalizar(marca);
  if (!m) return [];
  const elegido = tipoDe(tipo);
  const tipos = elegido ? [elegido] : CATALOGO_EQUIPOS;
  return tipos.flatMap((x) => Object.entries(x.marcas).filter(([nombre]) => normalizar(nombre) === m).flatMap(([, modelos]) => modelos));
}
