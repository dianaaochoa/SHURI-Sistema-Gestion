import { REQUISITOS } from '../acceso/contrasena';
import { calcularTotales, totalLinea, Linea } from '../cajera/punto-de-venta/venta.service';
import { iniciales, rutaInicio } from '../sistema/navegacion';
import { crearXlsx, leerXlsx } from './excel';
import { formatearDinero, formatearDuracion, formatearFechaCorta, saludoDelDia } from './formato';
import { generarQr } from './qr/qr';

const linea = (precio: number, cantidad = 1, descuento = 0): Linea => ({ sku: 'X', nombre: 'X', precio, cantidad, descuento, disponibles: 10 });

describe('formato', () => {
  it('dinero en pesos mexicanos, con y sin centavos', () => {
    expect(formatearDinero(1234.5)).toBe('$1,234.50');
    expect(formatearDinero(1000, true)).toBe('$1,000');
  });

  it('fecha corta sin punto en el mes (16 oct 2026)', () => {
    expect(formatearFechaCorta(new Date(2026, 9, 16))).toBe('16 oct 2026');
  });

  it('duración en horas y minutos', () => {
    const desde = new Date(2026, 0, 1, 9, 0);
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 13, 42))).toBe('4 h 42 min');
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 9, 25))).toBe('25 min');
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 8, 0))).toBe('0 min');
  });

  it('saludo según la hora', () => {
    expect(saludoDelDia(new Date(2026, 0, 1, 9))).toBe('Buenos días');
    expect(saludoDelDia(new Date(2026, 0, 1, 15))).toBe('Buenas tardes');
    expect(saludoDelDia(new Date(2026, 0, 1, 21))).toBe('Buenas noches');
  });
});

describe('reglas de contraseña (A.5)', () => {
  const cumple = (v: string) => REQUISITOS.map((r) => r.cumple(v));

  it('una contraseña segura cumple las 4 reglas', () => {
    expect(cumple('Shuri2026!')).toEqual([true, true, true, true]);
  });

  it('marca cada regla que falta', () => {
    expect(cumple('abc')).toEqual([false, false, false, false]);
    expect(cumple('abcdefgh')).toEqual([true, false, false, false]);
    expect(cumple('Ñandú123')).toEqual([true, true, true, false]);
  });
});

describe('navegación', () => {
  it('cada rol tiene su inicio', () => {
    expect(rutaInicio('administrador')).toBe('/administrador/inicio');
    expect(rutaInicio('cajera')).toBe('/cajera/inicio');
    expect(rutaInicio('jefe-tecnicos')).toBe('/jefe/inicio');
    expect(rutaInicio('tecnico')).toBe('/tecnico/inicio');
  });

  it('iniciales del avatar (máximo 2)', () => {
    expect(iniciales('Ana Martínez López')).toBe('AM');
    expect(iniciales('  sofía ')).toBe('S');
  });
});

describe('totales del punto de venta (C2)', () => {
  it('total de una línea con su descuento', () => {
    expect(totalLinea(linea(100, 3, 10))).toBe(270);
  });

  it('IVA del 16 % sobre el subtotal', () => {
    const t = calcularTotales([linea(100, 2)], null);
    expect(t.subtotal).toBe(200);
    expect(t.iva).toBe(32);
    expect(t.total).toBe(232);
  });

  it('descuento a toda la venta en %', () => {
    const t = calcularTotales([linea(100, 2)], { modo: '%', valor: 10, motivo: 'Cliente frecuente' });
    expect(t.subtotal).toBe(180);
    expect(t.total).toBe(208.8);
    expect(t.descuento).toBe(20);
  });

  it('descuento en $ se resta del total con IVA', () => {
    const t = calcularTotales([linea(100, 2)], { modo: '$', valor: 32, motivo: 'Ajuste' });
    expect(t.total).toBe(200);
  });

  it('precios con IVA incluido no pierden centavos al sumar', () => {
    // $128.45 con IVA incluido, como vienen del inventario
    const t = calcularTotales([linea(128.45 / 1.16, 3)], null);
    expect(t.total).toBe(385.35);
  });
});

describe('Excel .xlsx propio (compartido/excel.ts)', () => {
  it('lo que se escribe se vuelve a leer igual (textos, números, acentos y símbolos)', async () => {
    const filas = [
      ['SKU', 'Nombre', 'Precio'],
      ['ACC-001', 'Mica "cristal" <templado> & más', 100],
      ['REF-Ñ', 'Pantalla Samsung A15', 980.5],
    ];
    const archivo = new Blob([crearXlsx(filas, 'Productos')]);
    const leido = await leerXlsx(archivo);
    expect(leido.hoja).toBe('Productos');
    expect(leido.filas).toEqual(filas.map((f) => f.map(String)));
  });

  it('el archivo es un ZIP válido (empieza con PK)', () => {
    const bytes = crearXlsx([['a']]);
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe('PK');
  });

  it('rechaza un archivo que no es .xlsx', async () => {
    await expectAsync(leerXlsx(new Blob(['no soy excel']))).toBeRejected();
  });
});

describe('códigos QR propios (compartido/qr)', () => {
  const finder = (m: boolean[][], fila: number, col: number) =>
    [0, 1, 2, 3, 4, 5, 6].every((i) => m[fila][col + i] && m[fila + 6][col + i] && m[fila + i][col] && m[fila + i][col + 6]);

  it('un texto corto cabe en la versión 1 (21 × 21)', () => {
    const m = generarQr('SHURI');
    expect(m.length).toBe(21);
    expect(m.every((f) => f.length === 21)).toBeTrue();
  });

  it('tiene los 3 patrones de posición en las esquinas', () => {
    const m = generarQr('https://shuri.mx/portal/equipo/1024');
    const n = m.length;
    expect(finder(m, 0, 0)).toBeTrue();
    expect(finder(m, 0, n - 7)).toBeTrue();
    expect(finder(m, n - 7, 0)).toBeTrue();
  });

  it('un texto más largo usa una versión mayor y siempre da el mismo código', () => {
    const largo = 'https://shuri-six.vercel.app/portal/factura?folio=V-00862&total=899.00';
    expect(generarQr(largo).length).toBeGreaterThan(21);
    expect(generarQr(largo)).toEqual(generarQr(largo));
  });
});
