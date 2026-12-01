import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';
import { guardarToken } from './token-api';

describe('authInterceptor', () => {
  let http: HttpClient;
  let api: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    api = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => api.verify());

  it('agrega el token Bearer del personal y pide JSON', () => {
    guardarToken('personal', 'token-personal');
    http.get(`${environment.apiUrl}/auth/me`).subscribe();
    const req = api.expectOne(`${environment.apiUrl}/auth/me`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-personal');
    expect(req.request.headers.get('Accept')).toBe('application/json');
    req.flush({});
  });

  it('en las rutas /portal usa el token del cliente, no el del personal', () => {
    guardarToken('personal', 'token-personal');
    guardarToken('portal', 'token-cliente');
    http.get(`${environment.apiUrl}/portal/orders`).subscribe();
    const req = api.expectOne(`${environment.apiUrl}/portal/orders`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-cliente');
    req.flush({});
  });

  it('sin sesión no manda Authorization', () => {
    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe();
    const req = api.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('no toca peticiones a otros sitios (no filtra el token)', () => {
    guardarToken('personal', 'token-personal');
    http.get('https://otro-sitio.com/datos').subscribe();
    const req = api.expectOne('https://otro-sitio.com/datos');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    expect(req.request.headers.has('Accept')).toBeFalse();
    req.flush({});
  });

  it('403 PASSWORD_CHANGE_REQUIRED lleva a "Crea tu contraseña"', () => {
    guardarToken('personal', 'temporal');
    const ir = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    let error: unknown;
    http.get(`${environment.apiUrl}/orders`).subscribe({ error: (e) => (error = e) });
    api.expectOne(`${environment.apiUrl}/orders`).flush({ message: 'Cambia tu contraseña', code: 'PASSWORD_CHANGE_REQUIRED' }, { status: 403, statusText: 'Forbidden' });
    expect(ir).toHaveBeenCalledWith('/crear-contrasena');
    expect(error).toBeTruthy();
  });

  it('un 401 sin sesión (login fallido) se deja a la pantalla, sin cerrar nada', () => {
    let status = 0;
    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe({ error: (e) => (status = e.status) });
    api.expectOne(`${environment.apiUrl}/auth/login`).flush({ message: 'Datos incorrectos' }, { status: 401, statusText: 'Unauthorized' });
    expect(status).toBe(401);
  });
});
