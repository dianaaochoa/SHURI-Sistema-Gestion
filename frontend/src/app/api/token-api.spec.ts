import { borrarToken, guardarToken, leerToken } from './token-api';

describe('token-api', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('sin sesión no hay token', () => {
    expect(leerToken('personal')).toBeNull();
    expect(leerToken('portal')).toBeNull();
  });

  it('sin "Recordarme" guarda el token solo en la pestaña (sessionStorage)', () => {
    guardarToken('personal', 'abc');
    expect(sessionStorage.getItem('shuri.token')).toBe('abc');
    expect(localStorage.getItem('shuri.token')).toBeNull();
    expect(leerToken('personal')).toBe('abc');
  });

  it('con "Recordarme" el token sobrevive a cerrar el navegador (localStorage)', () => {
    guardarToken('personal', 'xyz', true);
    expect(localStorage.getItem('shuri.token')).toBe('xyz');
    expect(sessionStorage.getItem('shuri.token')).toBeNull();
  });

  it('al guardar uno nuevo borra el anterior del otro almacén', () => {
    guardarToken('personal', 'viejo', true);
    guardarToken('personal', 'nuevo', false);
    expect(localStorage.getItem('shuri.token')).toBeNull();
    expect(leerToken('personal')).toBe('nuevo');
  });

  it('el personal y el portal tienen cada uno su token', () => {
    guardarToken('personal', 'p1');
    guardarToken('portal', 'c1');
    expect(leerToken('personal')).toBe('p1');
    expect(leerToken('portal')).toBe('c1');
    borrarToken('personal');
    expect(leerToken('personal')).toBeNull();
    expect(leerToken('portal')).toBe('c1');
  });
});
