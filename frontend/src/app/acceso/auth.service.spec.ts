import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { leerToken } from '../api/token-api';
import { AuthService, CLAVE_SESION, normalizarRespuesta } from './auth.service';

const API = environment.apiUrl;

/** Usuario como lo responde la API (docs/api/endpoints.md §3). */
function usuarioApi(slug: 'super_admin' | 'admin' | 'head_technician' | 'technician' | 'cashier', extra: Record<string, unknown> = {}) {
  return {
    id: 7,
    name: 'Sofía Cajera',
    username: 'sofia',
    email: 'caja@shuri.test',
    phone: null,
    role: { slug, name: slug === 'cashier' ? 'Cajera' : 'Rol' },
    permissions: ['pos.sell'],
    max_discount_pct: 10,
    cash_register_id: 1,
    cash_register: { id: 1, name: 'Caja 01' },
    shift: 'morning',
    must_change_password: false,
    has_security_question: true,
    last_login_at: null,
    ...extra,
  };
}

describe('AuthService (con la API)', () => {
  let auth: AuthService;
  let api: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    api = TestBed.inject(HttpTestingController);
  });

  afterEach(() => api.verify());

  it('arranca sin sesión', () => {
    expect(auth.sesion()).toBeNull();
    expect(auth.autenticado()).toBeFalse();
  });

  it('login sin MFA abre la sesión, guarda el token y traduce el rol de la API', () => {
    let resultado: unknown;
    auth.iniciarSesion(' sofia ', 'password', false).subscribe((r) => (resultado = r));
    const req = api.expectOne(`${API}/auth/login`);
    expect(req.request.body).toEqual({ login: 'sofia', password: 'password' });
    req.flush({ mfa_required: false, token: 'tkn', expires_at: '2026-12-01', user: usuarioApi('cashier') });

    expect((resultado as { ok: boolean }).ok).toBeTrue();
    expect(auth.sesion()?.rol).toBe('cajera');
    expect(auth.sesion()?.puesto).toBe('Cajera · Caja 01');
    expect(auth.sesion()?.turno).toBe('Matutino');
    expect(leerToken('personal')).toBe('tkn');
    expect(sessionStorage.getItem(CLAVE_SESION)).toContain('"usuario":"sofia"');
  });

  it('con MFA devuelve el reto (correo enmascarado) y no abre sesión todavía', () => {
    let resultado: { ok: boolean; mfa?: { retoId: string; correo: string } } | undefined;
    auth.iniciarSesion('jefe', 'password', true).subscribe((r) => (resultado = r as typeof resultado));
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: true, challenge_id: 'reto-1', expires_at: 'x', email_hint: 'j***@shuri.test', message: 'Te enviamos un código' });

    expect(resultado?.ok).toBeFalse();
    expect(resultado?.mfa).toEqual(jasmine.objectContaining({ retoId: 'reto-1', correo: 'j***@shuri.test' }));
    expect(auth.sesion()).toBeNull();
    expect(leerToken('personal')).toBeNull();
  });

  it('el código MFA correcto abre la sesión y respeta "Recordarme"', () => {
    auth.iniciarSesion('jefe', 'password', true).subscribe();
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: true, challenge_id: 'reto-1', expires_at: 'x', email_hint: 'j***', message: 'm' });

    auth.verificarCodigo('reto-1', '123456').subscribe();
    const req = api.expectOne(`${API}/auth/2fa/verify`);
    expect(req.request.body).toEqual({ challenge_id: 'reto-1', code: '123456' });
    req.flush({ token: 'tkn-jefe', expires_at: 'x', user: usuarioApi('head_technician', { username: 'jefe', name: 'Jefe de Taller' }) });

    expect(auth.sesion()?.rol).toBe('jefe-tecnicos');
    expect(localStorage.getItem('shuri.token')).toBe('tkn-jefe');
  });

  it('el súper usuario usa las pantallas del administrador', () => {
    auth.iniciarSesion('gael', 'x', false).subscribe();
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: false, token: 't', expires_at: 'x', user: usuarioApi('super_admin', { role: { slug: 'super_admin', name: 'Super usuario' } }) });
    expect(auth.sesion()?.rol).toBe('administrador');
    expect(auth.sesion()?.puesto).toBe('Super usuario');
  });

  it('datos incorrectos regresan el mensaje de la API sin abrir sesión', () => {
    let resultado: { ok: boolean; mensaje?: string } | undefined;
    auth.iniciarSesion('sofia', 'mala', false).subscribe((r) => (resultado = r as typeof resultado));
    api.expectOne(`${API}/auth/login`).flush({ message: 'Usuario o contraseña incorrectos. Te quedan 2 intentos.' }, { status: 422, statusText: 'Unprocessable' });
    expect(resultado).toEqual({ ok: false, mensaje: 'Usuario o contraseña incorrectos. Te quedan 2 intentos.' });
    expect(auth.sesion()).toBeNull();
  });

  it('recuperación: con pregunta devuelve el id y la pregunta; sin ella, el aviso de la API', () => {
    let paso1: unknown;
    auth.iniciarRecuperacion('sofia').subscribe((r) => (paso1 = r));
    api.expectOne(`${API}/auth/password/forgot`).flush({ requires_answer: true, recovery_id: 'rec-9', security_question: '¿Cómo se llamaba tu primera mascota?' });
    expect(paso1).toEqual({ ok: true, recuperacionId: 'rec-9', pregunta: '¿Cómo se llamaba tu primera mascota?' });

    let sinPregunta: unknown;
    auth.iniciarRecuperacion('nadie').subscribe((r) => (sinPregunta = r));
    api.expectOne(`${API}/auth/password/forgot`).flush({ requires_answer: false, message: 'Pide una contraseña temporal al administrador.' });
    expect(sinPregunta).toEqual({ ok: false, mensaje: 'Pide una contraseña temporal al administrador.' });
  });

  it('recuperación: la respuesta correcta devuelve el correo enmascarado', () => {
    let r: unknown;
    auth.responderPregunta('rec-9', 'Firulais').subscribe((x) => (r = x));
    const req = api.expectOne(`${API}/auth/password/answer`);
    expect(req.request.body).toEqual({ recovery_id: 'rec-9', answer: 'Firulais' });
    req.flush({ email_hint: 'c***@shuri.test' });
    expect(r).toEqual({ ok: true, correo: 'c***@shuri.test' });
  });

  it('cerrar sesión revoca el token en la API y limpia el navegador', () => {
    auth.iniciarSesion('sofia', 'password', true).subscribe();
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: false, token: 'tkn', expires_at: 'x', user: usuarioApi('cashier') });

    auth.cerrarSesion();
    api.expectOne(`${API}/auth/logout`).flush({});
    expect(auth.sesion()).toBeNull();
    expect(leerToken('personal')).toBeNull();
    expect(localStorage.getItem(CLAVE_SESION)).toBeNull();
  });

  it('normaliza las respuestas secretas sin acentos, mayúsculas ni espacios de más', () => {
    expect(normalizarRespuesta('  Firuláis  ')).toBe('firulais');
    expect(normalizarRespuesta('Benito   JUÁREZ')).toBe('benito juarez');
  });
});
