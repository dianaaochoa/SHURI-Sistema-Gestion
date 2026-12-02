import { formatearDinero, formatearDuracion, formatearFechaCorta, formatearHora, saludoDelDia } from './formato';

/** Formatos de Figma (Reglas generales): importes $1,234.56 · fechas 16 oct 2026 · horas 24 h. */
describe('formato', () => {
  it('formatea importes en pesos con centavos y sin centavos', () => {
    expect(formatearDinero(1234.5)).toBe('$1,234.50');
    expect(formatearDinero(0)).toBe('$0.00');
    expect(formatearDinero(1500, true)).toBe('$1,500');
  });

  it('formatea la fecha corta como "16 oct 2026"', () => {
    expect(formatearFechaCorta(new Date(2026, 9, 16))).toBe('16 oct 2026');
  });

  it('formatea la hora en 24 horas', () => {
    expect(formatearHora(new Date(2026, 0, 1, 9, 5))).toBe('09:05');
    expect(formatearHora(new Date(2026, 0, 1, 18, 30))).toBe('18:30');
  });

  it('formatea la duración en horas y minutos, nunca negativa', () => {
    const desde = new Date(2026, 0, 1, 9, 0);
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 13, 42))).toBe('4 h 42 min');
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 9, 25))).toBe('25 min');
    expect(formatearDuracion(desde, new Date(2026, 0, 1, 8, 0))).toBe('0 min');
  });

  it('saluda según la hora del día', () => {
    expect(saludoDelDia(new Date(2026, 0, 1, 8))).toBe('Buenos días');
    expect(saludoDelDia(new Date(2026, 0, 1, 15))).toBe('Buenas tardes');
    expect(saludoDelDia(new Date(2026, 0, 1, 21))).toBe('Buenas noches');
  });
});
