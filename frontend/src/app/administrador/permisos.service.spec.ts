import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { CLAVE_SESION, Sesion } from '../acceso/auth.service';
import { guardarToken } from '../api/token-api';
import { PermisosService } from './permisos.service';

function servicioCon(sesion: Partial<Sesion> | null): PermisosService {
  localStorage.clear();
  sessionStorage.clear();
  if (sesion) {
    guardarToken('personal', 'tkn');
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ usuario: 'x', nombre: 'X', puesto: '', requiereCambioContrasena: false, ...sesion }));
  }
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
  return TestBed.inject(PermisosService);
}

describe('PermisosService', () => {
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('sin sesión no hay ningún permiso', () => {
    const p = servicioCon(null);
    expect(p.puede('vender')).toBeFalse();
    expect(p.puede('usuarios')).toBeFalse();
  });

  it('usa los permisos reales que mandó la API', () => {
    const p = servicioCon({ rol: 'cajera', permisos: ['pos.sell', 'pos.discount'] });
    expect(p.puede('vender')).toBeTrue();
    expect(p.puede('descuentos')).toBeTrue();
    expect(p.puede('cancelar')).toBeFalse();
    expect(p.puede('reportes')).toBeFalse();
  });

  it('basta con uno de los permisos de la API que conceden la pantalla', () => {
    const p = servicioCon({ rol: 'cajera', permisos: ['pos.refund'] });
    expect(p.puede('cancelar')).toBeTrue();
  });

  it('una sesión vieja sin permisos usa la matriz por rol', () => {
    const p = servicioCon({ rol: 'tecnico' });
    expect(p.puede('banco')).toBeTrue();
    expect(p.puede('vender')).toBeFalse();
  });

  it('al guardar la matriz, el administrador nunca pierde Usuarios y configuración', () => {
    const p = servicioCon({ rol: 'administrador' });
    const matriz = structuredClone(p.matriz());
    matriz.usuarios.administrador = false;
    p.guardar(matriz, 15);
    expect(p.matriz().usuarios.administrador).toBeTrue();
    expect(p.descuentoCajera()).toBe(15);
  });
});
