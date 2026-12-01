import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../acceso/auth.service';
import { mensajeDeError } from '../api/errores-api';
import { DatosFiscales } from '../cajera/punto-de-venta/clientes.datos';
import { redondear } from '../cajera/punto-de-venta/venta.service';
import { HistorialVentasService } from '../cajera/ventas/historial-ventas.service';
import { EMISOR_FISCAL } from './configuracion.service';
import { FacturaApi, cfdiDeApi, receptorApi } from './facturacion.api';

export type EstadoCfdi = 'timbrada' | 'cancelada' | 'error';
export type QuienPidio = 'Caja' | 'Autofactura' | 'Admin';
export type MotivoCancelacion = '01' | '02' | '03';

/** Motivos de cancelación del SAT (Figma AD6.2). */
export const MOTIVOS_CANCELACION: Record<MotivoCancelacion, { texto: string; detalle: string }> = {
  '01': { texto: '01 · Con errores, con relación', detalle: 'Se emite una nueva factura que la sustituye' },
  '02': { texto: '02 · Con errores, sin relación', detalle: 'Datos incorrectos sin factura nueva' },
  '03': { texto: '03 · No se llevó a cabo la operación', detalle: 'Venta cancelada o devuelta' },
};

export const ESTADOS_CFDI: Record<EstadoCfdi, { texto: string; tono: string }> = {
  timbrada: { texto: 'Timbrada', tono: 'exito' },
  cancelada: { texto: 'Cancelada', tono: 'peligro' },
  error: { texto: 'Error', tono: 'advertencia' },
};

export const RFC_PUBLICO = 'XAXX010101000';

export interface Cfdi {
  /** id en la API (para cancelar o sustituir). */
  id?: number;
  serie: string;
  folio: number;
  /** ISO */
  fecha: string;
  cliente: string;
  rfc: string;
  /** "Venta V-00862", "Orden #1023" o "Global oct". */
  origen: string;
  total: number;
  pidio: QuienPidio;
  estado: EstadoCfdi;
  uuid: string;
  /** Factura global: mes que cubre ("2026-10"). */
  global?: string;
  /** Folio de la factura a la que sustituye (motivo 01). */
  sustituye?: string;
  cancelacion?: { motivo: MotivoCancelacion; fecha: string; por: string; sustituta?: string };
  /** Folios de las ventas que ampara (con la API). */
  ventas?: string[];
}

/** Resultado de timbrar o cancelar: `valor` es la serie-folio de la factura nueva (o null). */
export type ResultadoFactura = { ok: true; valor: string | null; mensaje: string } | { ok: false; mensaje: string };

export const serieFolio = (c: Pick<Cfdi, 'serie' | 'folio'>) => `${c.serie}-${String(c.folio).padStart(4, '0')}`;

/** "Hoy", "Ayer" o "15 oct". */
export function diaFactura(iso: string): string {
  const f = new Date(iso);
  const hoy = new Date();
  const dias = Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime() - new Date(f.getFullYear(), f.getMonth(), f.getDate()).getTime()) / 86_400_000);
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  return `${f.getDate()} ${f.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}`;
}

const DIA = 86_400_000;
const hace = (dias: number, hora = 12) => {
  const d = new Date(Date.now() - dias * DIA);
  d.setHours(hora, 0, 0, 0);
  // Las de "hoy" no pueden quedar en el futuro: si aún no es esa hora, se ponen unos minutos antes.
  if (d.getTime() > Date.now()) return new Date(Date.now() - (hora === 13 ? 10 : 40) * 60_000).toISOString();
  return d.toISOString();
};
const uuid = () =>
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16).toUpperCase();
  });

/** Las facturas de Figma AD6.1, con fechas relativas a hoy. */
function demo(totalV862: number): Cfdi[] {
  const anterior = new Date();
  anterior.setDate(0);
  const mesGlobal = new Date(anterior.getFullYear(), anterior.getMonth() - 1, 1);
  const idGlobal = `${mesGlobal.getFullYear()}-${String(mesGlobal.getMonth() + 1).padStart(2, '0')}`;
  const corto = mesGlobal.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '');
  const base = { serie: 'A', estado: 'timbrada' as EstadoCfdi };
  return [
    { ...base, folio: 412, fecha: hace(0, 13), cliente: 'María Hernández', rfc: 'HEMM850312QX4', origen: 'Venta V-00862', total: totalV862, pidio: 'Caja', uuid: uuid() },
    { ...base, folio: 411, fecha: hace(0, 10), cliente: 'Héctor Ramos', rfc: 'RAHH870615T52', origen: 'Orden #1023', total: 1160, pidio: 'Autofactura', uuid: uuid() },
    { ...base, folio: 410, fecha: hace(3), cliente: 'Comercial Lomas SA', rfc: 'CLO120415PL8', origen: 'Venta V-00849', total: 4320, pidio: 'Caja', uuid: uuid() },
    {
      ...base,
      folio: 409,
      fecha: hace(4),
      cliente: 'Pedro Núñez',
      rfc: 'NUPP881120KJ3',
      origen: 'Venta V-00845',
      total: 950,
      pidio: 'Autofactura',
      uuid: uuid(),
      estado: 'cancelada',
      cancelacion: { motivo: '03', fecha: hace(3, 17), por: 'Verónica Castillo' },
    },
    { ...base, folio: 408, fecha: new Date(anterior.getFullYear(), anterior.getMonth(), 2, 11).toISOString(), cliente: 'Público en general', rfc: RFC_PUBLICO, origen: `Global ${corto}`, total: 61240, pidio: 'Admin', uuid: uuid(), global: idGlobal },
  ];
}

/**
 * AD6 · Facturas (CFDI 4.0) del negocio. Las ventas con factura (C2.18) y las entregas con factura (C6) se timbran aquí.
 * Con `invoicing.issue` (caja y admin) se usa la API: GET /invoices, POST /invoices, factura global,
 * cancelar y sustituir. El timbrado es **simulado** (sin validez fiscal). Sin sesión, datos de prueba.
 */
@Injectable({ providedIn: 'root' })
export class FacturacionService {
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;
  private readonly demo = demo(inject(HistorialVentasService).ventas().find((v) => v.folio === 'V-00862')?.total ?? 899);

  readonly facturas = signal<Cfdi[]>(this.demo);
  /** Paquete de timbres contratado y los que quedan. */
  readonly paquete = 500;
  readonly timbres = signal(436);
  readonly error = signal<string | null>(null);

  private readonly desdeApi = signal(false);
  readonly conApi = this.desdeApi.asReadonly();

  constructor() {
    effect(() => {
      const sesion = this.auth.sesion();
      untracked(() => {
        if (sesion?.id !== undefined && (sesion.permisos ?? []).includes('invoicing.issue')) this.cargar();
        else if (this.desdeApi()) {
          this.desdeApi.set(false);
          this.facturas.set(this.demo);
          this.timbres.set(436);
        }
      });
    });
  }

  /** GET /invoices: todas las facturas y los timbres que quedan. */
  cargar(): void {
    this.http.get<{ stamps_remaining: number; data: FacturaApi[] }>(`${this.api}/invoices`, { params: { per_page: 500 } }).subscribe({
      next: (r) => {
        this.facturas.set(r.data.map(cfdiDeApi));
        this.timbres.set(r.stamps_remaining);
        this.desdeApi.set(true);
        this.error.set(null);
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  /** Dispara la petición aunque nadie se suscriba y comparte el resultado. */
  private mandar(peticion: Observable<ResultadoFactura>): Observable<ResultadoFactura> {
    const r = peticion.pipe(
      catchError((e) => of<ResultadoFactura>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }

  /** Pone (o reemplaza) la factura que devolvió la API y descuenta el timbre. */
  private poner(api: FacturaApi, gastaTimbre: boolean): Cfdi {
    const c = cfdiDeApi(api);
    this.facturas.update((lista) => [c, ...lista.filter((x) => x.id !== c.id)]);
    if (gastaTimbre) this.timbres.update((t) => Math.max(0, t - 1));
    return c;
  }

  /**
   * C2.18 / C6 · Factura individual de una o varias ventas pagadas (POST /invoices).
   * `local` se usa sin la API para timbrar en memoria.
   */
  facturarVentas(ventas: string[], fiscal: DatosFiscales, local: Pick<Cfdi, 'cliente' | 'origen' | 'total'>): Observable<ResultadoFactura> {
    if (!this.desdeApi()) return of({ ok: true, valor: this.timbrar({ ...local, rfc: fiscal.rfc, pidio: 'Caja' }), mensaje: '' });
    if (!ventas.length) return of({ ok: false, mensaje: 'No hay una venta cobrada que facturar.' });
    return this.mandar(
      this.http.post<{ message: string; data: FacturaApi }>(`${this.api}/invoices`, { sales: ventas, ...receptorApi(fiscal), save_profile: true }).pipe(
        map((r) => ({ ok: true as const, valor: serieFolio(this.poner(r.data, true)), mensaje: r.message })),
      ),
    );
  }

  /** AD6.3 · Factura global del mes (POST /invoices/global). */
  timbrarGlobal(mes: string, local: Pick<Cfdi, 'origen' | 'total'>): Observable<ResultadoFactura> {
    if (!this.desdeApi()) return of({ ok: true, valor: this.timbrar({ ...local, cliente: 'Público en general', rfc: RFC_PUBLICO, pidio: 'Admin', global: mes }), mensaje: '' });
    return this.mandar(
      this.http.post<{ message: string; data: FacturaApi }>(`${this.api}/invoices/global`, { period: mes }).pipe(
        map((r) => ({ ok: true as const, valor: serieFolio(this.poner(r.data, true)), mensaje: r.message })),
      ),
    );
  }

  readonly siguienteFolio = computed(() => Math.max(0, ...this.facturas().map((f) => f.folio)) + 1);

  /** Timbra una factura nueva (gasta un timbre) y regresa su serie-folio. */
  timbrar(datos: Pick<Cfdi, 'cliente' | 'rfc' | 'origen' | 'total' | 'pidio'> & Partial<Pick<Cfdi, 'global' | 'sustituye'>>): string {
    const nueva: Cfdi = { ...datos, serie: EMISOR_FISCAL.serie, folio: this.siguienteFolio(), fecha: new Date().toISOString(), estado: 'timbrada', uuid: uuid(), total: redondear(datos.total) };
    this.facturas.update((lista) => [nueva, ...lista]);
    this.timbres.update((t) => Math.max(0, t - 1));
    return serieFolio(nueva);
  }

  /**
   * AD6.2 · Cancela; con motivo 01 se emite la que la sustituye.
   * Con la API: 01 → POST /invoices/{id}/replace (mismos datos), 02/03 → POST /invoices/{id}/cancel.
   */
  cancelarFactura(folio: string, motivo: MotivoCancelacion): Observable<ResultadoFactura> {
    const f = this.facturas().find((x) => serieFolio(x) === folio);
    if (!f || f.estado !== 'timbrada') return of({ ok: false, mensaje: 'La factura ya no está vigente.' });
    if (!this.desdeApi() || !f.id) return of({ ok: true, valor: this.cancelar(folio, motivo), mensaje: '' });
    if (motivo === '01') {
      return this.mandar(
        this.http.post<{ message: string; data: FacturaApi; replaced: FacturaApi }>(`${this.api}/invoices/${f.id}/replace`, {}).pipe(
          map((r) => {
            this.poner(r.replaced, false);
            return { ok: true as const, valor: serieFolio(this.poner(r.data, true)), mensaje: r.message };
          }),
        ),
      );
    }
    return this.mandar(
      this.http.post<{ message: string; data: FacturaApi }>(`${this.api}/invoices/${f.id}/cancel`, { reason: motivo }).pipe(
        map((r) => {
          this.poner(r.data, false);
          return { ok: true as const, valor: null, mensaje: r.message };
        }),
      ),
    );
  }

  /** Cancelación en memoria (datos de prueba). */
  cancelar(folio: string, motivo: MotivoCancelacion): string | null {
    const f = this.facturas().find((x) => serieFolio(x) === folio);
    if (!f || f.estado !== 'timbrada') return null;
    const sustituta = motivo === '01' ? this.timbrar({ cliente: f.cliente, rfc: f.rfc, origen: f.origen, total: f.total, pidio: 'Admin', global: f.global, sustituye: folio }) : undefined;
    const por = this.auth.sesion()?.nombre ?? '';
    this.facturas.update((lista) =>
      lista.map((x) => (serieFolio(x) === folio ? { ...x, estado: 'cancelada', cancelacion: { motivo, fecha: new Date().toISOString(), por, sustituta } } : x)),
    );
    return sustituta ?? null;
  }

  /** La factura global vigente (no cancelada) de un mes. */
  globalDe(mes: string): Cfdi | undefined {
    return this.facturas().find((f) => f.global === mes && f.estado === 'timbrada');
  }
}
