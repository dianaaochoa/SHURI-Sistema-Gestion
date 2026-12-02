import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { codigoDeError, erroresDeCampos, mensajeDeError } from './errores-api';
import { borrarToken, guardarToken, leerToken } from './token-api';

const API = environment.apiUrl;

describe('API: tokens', () => {
  afterEach(() => {
    borrarToken('personal');
    borrarToken('portal');
  });

  it('el personal y el portal guardan cada uno su propio token', () => {
    guardarToken('personal', 'token-personal');
    guardarToken('portal', 'token-portal');
    expect(leerToken('personal')).toBe('token-personal');
    expect(leerToken('portal')).toBe('token-portal');
  });

  it('sin "Recordarme" el token se borra al cerrar la pestaña (sessionStorage); con él, se queda (localStorage)', () => {
    guardarToken('personal', 'temporal');
    expect(sessionStorage.getItem('shuri.token')).toBe('temporal');
    expect(localStorage.getItem('shuri.token')).toBeNull();

    guardarToken('personal', 'recordado', true);
    expect(localStorage.getItem('shuri.token')).toBe('recordado');
    expect(sessionStorage.getItem('shuri.token')).toBeNull();
  });

  it('al cerrar sesión no queda ningún token', () => {
    guardarToken('personal', 'x', true);
    borrarToken('personal');
    expect(leerToken('personal')).toBeNull();
  });
});

describe('API: mensajes de error', () => {
  const error = (status: number, cuerpo: unknown) => new HttpErrorResponse({ status, error: cuerpo });

  it('muestra el mensaje en español que manda la API', () => {
    expect(mensajeDeError(error(422, { message: 'La caja ya tiene un turno abierto.' }))).toBe('La caja ya tiene un turno abierto.');
  });

  it('sin conexión avisa que revise su internet', () => {
    expect(mensajeDeError(error(0, null))).toContain('No hay conexión');
  });

  it('errores desconocidos dan un mensaje general', () => {
    expect(mensajeDeError(new Error('x'))).toContain('error inesperado');
  });

  it('los errores de validación se reparten por campo con su primer mensaje', () => {
    const e = error(422, { message: 'Datos inválidos', errors: { email: ['El correo no es válido.', 'otro'], name: ['Falta el nombre.'] } });
    expect(erroresDeCampos(e)).toEqual({ email: 'El correo no es válido.', name: 'Falta el nombre.' });
    expect(erroresDeCampos(error(500, {}))).toEqual({});
  });

  it('lee el código del error (ACCOUNT_LOCKED, FORBIDDEN…)', () => {
    expect(codigoDeError(error(423, { message: 'Bloqueada', code: 'ACCOUNT_LOCKED' }))).toBe('ACCOUNT_LOCKED');
    expect(codigoDeError(new Error('x'))).toBeNull();
  });
});

describe('API: interceptor', () => {
  let http: HttpClient;
  let servidor: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    servidor.verify();
    borrarToken('personal');
    borrarToken('portal');
  });

  it('agrega el token del personal y pide JSON', () => {
    guardarToken('personal', 'abc');
    http.get(`${API}/service-orders`).subscribe();
    const peticion = servidor.expectOne(`${API}/service-orders`);
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer abc');
    expect(peticion.request.headers.get('Accept')).toBe('application/json');
    peticion.flush({ data: [] });
  });

  it('en las rutas del portal usa el token del cliente, no el del personal', () => {
    guardarToken('personal', 'del-personal');
    guardarToken('portal', 'del-cliente');
    http.get(`${API}/portal/orders`).subscribe();
    const peticion = servidor.expectOne(`${API}/portal/orders`);
    expect(peticion.request.headers.get('Authorization')).toBe('Bearer del-cliente');
    peticion.flush({ data: [] });
  });

  it('sin sesión no manda ningún token', () => {
    http.get(`${API}/security-questions`).subscribe();
    const peticion = servidor.expectOne(`${API}/security-questions`);
    expect(peticion.request.headers.has('Authorization')).toBeFalse();
    peticion.flush({ data: [] });
  });

  it('nunca manda el token a sitios que no son la API', () => {
    guardarToken('personal', 'secreto');
    http.get('https://otro-sitio.test/datos').subscribe();
    const peticion = servidor.expectOne('https://otro-sitio.test/datos');
    expect(peticion.request.headers.has('Authorization')).toBeFalse();
    peticion.flush({});
  });

  it('con contraseña temporal (403 PASSWORD_CHANGE_REQUIRED) lleva a "Crea tu contraseña"', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigateByUrl').and.resolveTo(true);
    guardarToken('personal', 'temporal');

    http.get(`${API}/service-orders`).subscribe({ error: () => undefined });
    servidor.expectOne(`${API}/service-orders`).flush({ message: 'Cambia tu contraseña', code: 'PASSWORD_CHANGE_REQUIRED' }, { status: 403, statusText: 'Forbidden' });

    expect(router.navigateByUrl).toHaveBeenCalledWith('/crear-contrasena');
  });
});
