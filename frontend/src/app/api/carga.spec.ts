import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../environments/environment';
import { CargaService, SIN_BLOQUEO, cargaInterceptor } from './carga';

const API = environment.apiUrl;

/** "Guardando…": mientras se guarda algo, la pantalla no acepta otro clic (evita registrar dos veces). */
describe('API: bloqueo mientras se guarda', () => {
  let http: HttpClient;
  let servidor: HttpTestingController;
  let carga: CargaService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([cargaInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
    carga = TestBed.inject(CargaService);
  });

  afterEach(() => servidor.verify());

  it('una consulta (GET) no bloquea la pantalla', () => {
    http.get(`${API}/service-orders`).subscribe();
    expect(carga.ocupado()).toBeFalse();
    servidor.expectOne(`${API}/service-orders`).flush({ data: [] });
  });

  it('un guardado (POST) bloquea hasta que responde el servidor', () => {
    http.post(`${API}/purchase-orders`, {}).subscribe();
    expect(carga.ocupado()).toBeTrue();
    servidor.expectOne(`${API}/purchase-orders`).flush({ data: {} });
    expect(carga.ocupado()).toBeFalse();
  });

  it('si el guardado falla, la pantalla también se desbloquea', () => {
    http.put(`${API}/settings`, {}).subscribe({ error: () => undefined });
    expect(carga.ocupado()).toBeTrue();
    servidor.expectOne(`${API}/settings`).flush({ message: 'Error' }, { status: 422, statusText: 'Unprocessable' });
    expect(carga.ocupado()).toBeFalse();
  });

  it('con dos guardados en camino, sigue bloqueada hasta que terminan los dos', () => {
    http.post(`${API}/a`, {}).subscribe();
    http.delete(`${API}/b`).subscribe();
    servidor.expectOne(`${API}/a`).flush({});
    expect(carga.ocupado()).toBeTrue();
    servidor.expectOne(`${API}/b`).flush({});
    expect(carga.ocupado()).toBeFalse();
  });

  it('lo que se manda solo en segundo plano (ej. notificación leída) no bloquea', () => {
    http.post(`${API}/notifications/1/read`, {}, { context: new HttpContext().set(SIN_BLOQUEO, true) }).subscribe();
    expect(carga.ocupado()).toBeFalse();
    servidor.expectOne(`${API}/notifications/1/read`).flush({});
  });
});
