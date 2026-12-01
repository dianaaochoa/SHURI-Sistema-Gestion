import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { environment } from '../../../environments/environment';
import { IniciarSesionComponent } from './iniciar-sesion.component';

const API = environment.apiUrl;

describe('IniciarSesionComponent (A.1 · A.1b)', () => {
  let fixture: ComponentFixture<IniciarSesionComponent>;
  let api: HttpTestingController;
  let pantalla: HTMLElement;

  const escribir = (id: string, valor: string) => {
    const input = pantalla.querySelector<HTMLInputElement>(`#${id}`)!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  };
  const enviar = () => {
    pantalla.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [IniciarSesionComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(IniciarSesionComponent);
    api = TestBed.inject(HttpTestingController);
    pantalla = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => api.verify());

  it('sin datos no llama a la API y marca los dos campos', () => {
    enviar();
    api.expectNone(`${API}/auth/login`);
    const errores = Array.from(pantalla.querySelectorAll('.campo__error')).map((e) => e.textContent?.trim());
    expect(errores).toEqual(['Escribe tu usuario.', 'Escribe tu contraseña.']);
  });

  it('datos incorrectos muestran el aviso de la API', () => {
    escribir('usuario', 'sofia');
    escribir('contrasena', 'mala');
    enviar();
    api.expectOne(`${API}/auth/login`).flush({ message: 'Usuario o contraseña incorrectos.' }, { status: 422, statusText: 'x' });
    fixture.detectChanges();
    expect(pantalla.querySelector('[role="alert"]')?.textContent).toContain('Usuario o contraseña incorrectos.');
  });

  it('con MFA cambia al paso del código y lo valida antes de enviarlo', () => {
    escribir('usuario', 'jefe');
    escribir('contrasena', 'password');
    enviar();
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: true, challenge_id: 'r1', expires_at: 'x', email_hint: 'j***@shuri.test', message: 'Te enviamos un código de 6 dígitos a j***@shuri.test.' });
    fixture.detectChanges();

    expect(pantalla.textContent).toContain('Revisa tu correo');
    expect(pantalla.querySelector('#codigo')).not.toBeNull();

    escribir('codigo', '12');
    enviar();
    api.expectNone(`${API}/auth/2fa/verify`);
    expect(pantalla.textContent).toContain('Escribe los 6 dígitos del código.');

    fixture.componentInstance.volver();
  });

  it('el código correcto entra y manda a /inicio', () => {
    const router = TestBed.inject(Router);
    const ir = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    escribir('usuario', 'jefe');
    escribir('contrasena', 'password');
    enviar();
    api.expectOne(`${API}/auth/login`).flush({ mfa_required: true, challenge_id: 'r1', expires_at: 'x', email_hint: 'j***', message: 'm' });
    fixture.detectChanges();

    escribir('codigo', '123 456');
    enviar();
    const req = api.expectOne(`${API}/auth/2fa/verify`);
    expect(req.request.body.code).toBe('123456');
    req.flush({
      token: 't',
      expires_at: 'x',
      user: { id: 2, name: 'Jefe', username: 'jefe', email: 'j@x', phone: null, role: { slug: 'head_technician', name: 'Jefe de Técnicos' }, permissions: [], max_discount_pct: 0, cash_register_id: null, cash_register: null, must_change_password: false, has_security_question: true, last_login_at: null },
    });
    expect(ir).toHaveBeenCalled();
    expect(String(ir.calls.mostRecent().args[0])).toContain('inicio');
  });
});
