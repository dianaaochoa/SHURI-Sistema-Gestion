import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, CanActivateFn, Route, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';

import { CLAVE_SESION, Sesion } from './acceso/auth.service';
import { guardarToken } from './api/token-api';
import { routes } from './app.routes';

/** Sesión guardada antes de crear los servicios (así arranca AuthService, como al recargar la página). */
function conSesion(sesion: Partial<Sesion> | null): void {
  localStorage.clear();
  sessionStorage.clear();
  if (!sesion) return;
  guardarToken('personal', 'tkn');
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify({ usuario: 'x', nombre: 'X', puesto: '', requiereCambioContrasena: false, ...sesion }));
}

function guardaDe(ruta: Route | undefined): CanActivateFn {
  return ruta!.canActivate![0] as CanActivateFn;
}

/** Corre una guarda y devuelve `true` o la URL a la que manda. */
function correr(guarda: CanActivateFn): true | string {
  TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
  const r = TestBed.runInInjectionContext(() => guarda({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));
  return r === true ? true : TestBed.inject(Router).serializeUrl(r as UrlTree);
}

const inicio = guardaDe(routes.find((r) => r.path === 'inicio'));
const soloCajera = guardaDe(routes.find((r) => r.path === 'cajera'));
const soloJefe = guardaDe(routes.find((r) => r.path === 'jefe'));
const crearContrasena = guardaDe(routes[0].children!.find((r) => r.path === 'crear-contrasena'));

describe('Rutas protegidas (guards)', () => {
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  describe('/inicio (aSuInicio)', () => {
    it('sin sesión manda al inicio de sesión', () => {
      conSesion(null);
      expect(correr(inicio)).toBe('/iniciar-sesion');
    });

    it('con contraseña temporal manda a "Crea tu contraseña"', () => {
      conSesion({ rol: 'tecnico', requiereCambioContrasena: true });
      expect(correr(inicio)).toBe('/crear-contrasena');
    });

    it('cada rol llega a su propio inicio', () => {
      conSesion({ rol: 'cajera' });
      expect(correr(inicio)).toBe('/cajera/inicio');
    });
  });

  describe('secciones de cada rol (soloRol)', () => {
    it('la cajera entra a /cajera/…', () => {
      conSesion({ rol: 'cajera' });
      expect(correr(soloCajera)).toBeTrue();
    });

    it('la cajera no entra a /jefe/…: regresa a /inicio (CP-SEG-11)', () => {
      conSesion({ rol: 'cajera' });
      expect(correr(soloJefe)).toBe('/inicio');
    });

    it('sin sesión tampoco entra', () => {
      conSesion(null);
      expect(correr(soloCajera)).toBe('/inicio');
    });

    it('con contraseña temporal no entra hasta crear la suya', () => {
      conSesion({ rol: 'cajera', requiereCambioContrasena: true });
      expect(correr(soloCajera)).toBe('/inicio');
    });
  });

  describe('/crear-contrasena (conContrasenaTemporal)', () => {
    it('solo con contraseña temporal', () => {
      conSesion({ rol: 'tecnico', requiereCambioContrasena: true });
      expect(correr(crearContrasena)).toBeTrue();
    });

    it('sin temporal regresa al inicio de sesión', () => {
      conSesion({ rol: 'tecnico' });
      expect(correr(crearContrasena)).toBe('/iniciar-sesion');
    });
  });
});
