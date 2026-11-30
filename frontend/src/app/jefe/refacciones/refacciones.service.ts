import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../acceso/auth.service';
import { mensajeDeError } from '../../api/errores-api';
import { InventarioService } from '../../cajera/inventario/inventario.service';
import { folioParaApi } from '../../cajera/ordenes/ordenes.api';
import { OrdenesService } from '../../cajera/ordenes/ordenes.service';
import { CONDICION, DevolucionApi, PiezaApi, SolicitudApi, devolucionDeApi, solicitudDeApi } from './refacciones.api';

export type Urgencia = 'normal' | 'hoy';
export type EstadoPieza = 'nueva' | 'abierta' | 'danada';

export const ESTADOS_PIEZA: Record<EstadoPieza, { texto: string; detalle: string; tono: string }> = {
  nueva: { texto: 'Nueva, sin abrir', detalle: 'Regresa al stock disponible', tono: 'info' },
  abierta: { texto: 'Abierta, funciona', detalle: 'Regresa como pieza abierta', tono: 'advertencia' },
  danada: { texto: 'Dañada', detalle: 'No regresa al stock · se reporta', tono: 'peligro' },
};

/** Pieza que un técnico pide para una orden (J5.1). */
export interface Solicitud {
  id: string;
  orden: string;
  tecnico: string;
  sku: string;
  nombre: string;
  cantidad: number;
  urgencia: Urgencia;
  fecha: string;
  /** Es para una re-cotización: se pide solo si el cliente aprueba. */
  siAprueba?: boolean;
  estado: 'pendiente' | 'entregada' | 'rechazada' | 'pedida';
  pedido?: string;
  /** ISO: cuándo se la entregó el jefe ("Entregada 10:18", T3.3 y T5.1). */
  entregada?: string;
  /** Lo que escribió el técnico al pedirla (T5.2). */
  nota?: string;
  // ---- Solo con la API ----
  /** Stock de la pieza al momento de cargar la solicitud. */
  stock?: number;
  /** Quién la entregó o rechazó, y cuándo. */
  atendio?: string;
  atendida?: string;
  motivoRechazo?: string;
  /** Renglón de order_parts que se le entregó al técnico (para devolverla, T5.3). */
  pieza?: number;
  /** Piezas que todavía puede devolver. */
  devolvible?: number;
}

/** Pieza que regresa del taller sin usarse (J5.3). */
export interface Devolucion {
  id: string;
  /** id de part_returns en la API (para recibirla). */
  apiId?: number;
  orden: string;
  tecnico: string;
  sku: string;
  nombre: string;
  cantidad: number;
  /** Cómo dice el técnico que viene. */
  segunTecnico: EstadoPieza;
  motivo: string;
  fecha: string;
  recibida?: { estado: EstadoPieza; fecha: string; por: string };
}

export interface EventoRefaccion {
  fecha: string;
  folio: string;
  texto: string;
  por: string;
}

export type ResultadoRefaccion<T = undefined> = { ok: true; valor: T; mensaje: string } | { ok: false; mensaje: string };

const haceMin = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();

const SOLICITUDES_DEMO: Solicitud[] = [
  { id: 'R-214', orden: '#1029', tecnico: 'Carlos Ruiz', sku: 'CON-007', nombre: 'Adhesivo de tapa B-7000', cantidad: 1, urgencia: 'normal', fecha: haceMin(15), estado: 'pendiente' },
  { id: 'R-213', orden: '#1040', tecnico: 'Luis Ortega', sku: 'REF-G84-USB', nombre: 'Conector de carga Moto G84', cantidad: 1, urgencia: 'hoy', fecha: haceMin(40), estado: 'pendiente' },
  { id: 'R-215', orden: '#1024', tecnico: 'Luis Ortega', sku: 'REF-S22-FCAM', nombre: 'Flex de cámara frontal S22 Ultra', cantidad: 1, urgencia: 'normal', fecha: haceMin(55), siAprueba: true, estado: 'pendiente' },
  // Ya entregadas a Carlos (Figma T3.3 y T5.1); la de #0954 no se usó porque el equipo no tuvo reparación.
  { id: 'R-212', orden: '#1029', tecnico: 'Carlos Ruiz', sku: 'REF-S21-PAN', nombre: 'Pantalla AMOLED Samsung S21', cantidad: 1, urgencia: 'hoy', fecha: haceMin(60 * 3), estado: 'entregada', entregada: haceMin(60 * 2 + 40) },
  { id: 'R-210', orden: '#1043', tecnico: 'Carlos Ruiz', sku: 'REF-IP14-BAT', nombre: 'Batería iPhone 14', cantidad: 1, urgencia: 'normal', fecha: haceMin(60 * 31), estado: 'entregada', entregada: haceMin(60 * 30) },
  { id: 'R-207', orden: '#0954', tecnico: 'Carlos Ruiz', sku: 'REF-IP11-SEL', nombre: 'Kit de sellos iPhone 11', cantidad: 1, urgencia: 'normal', fecha: haceMin(60 * 24 * 60), estado: 'entregada', entregada: haceMin(60 * 24 * 59) },
];

const DEVOLUCIONES_DEMO: Devolucion[] = [
  { id: 'R-205', orden: '#1037', tecnico: 'Luis Ortega', sku: 'REF-P30-BAT', nombre: 'Batería Huawei P30', cantidad: 1, segunTecnico: 'nueva', motivo: 'cliente rechazó', fecha: haceMin(180) },
];

const HISTORIAL_DEMO: EventoRefaccion[] = [
  { fecha: haceMin(60 * 26), folio: 'R-211', texto: 'Kit de sellos iPhone 11 para #1028 · pedido en PED-0123', por: 'Jorge López' },
  { fecha: haceMin(60 * 30), folio: 'R-210', texto: 'Batería iPhone 14 para #1043 · entregada a Carlos Ruiz', por: 'Jorge López' },
  { fecha: haceMin(60 * 50), folio: 'R-209', texto: 'Pantalla OLED iPhone 12 para #1035 · apartada', por: 'Jorge López' },
];

/**
 * J5 · Solicitudes de refacción de los técnicos, devoluciones e historial.
 * Con sesión del personal se cargan de la API:
 *  - jefe (`parts.handle`): GET /part-requests y GET /part-returns
 *  - técnico (`parts.request`): GET /my/part-requests y GET /my/order-parts
 * Sin sesión quedan los datos de prueba. Los pedidos a proveedor y el stock viven en
 * `InventarioService` (los recibe caja en C7.5); marcar una solicitud como "pedida" es local
 * hasta que se conecten las compras.
 */
@Injectable({ providedIn: 'root' })
export class RefaccionesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly api = environment.apiUrl;
  private readonly inventario = inject(InventarioService);
  private readonly ordenes = inject(OrdenesService);

  readonly solicitudes = signal<Solicitud[]>(SOLICITUDES_DEMO);
  readonly devoluciones = signal<Devolucion[]>(DEVOLUCIONES_DEMO);
  /** Eventos que solo existen en el navegador: pedidos a proveedor y reclamos. */
  private readonly eventos = signal<EventoRefaccion[]>(HISTORIAL_DEMO);

  /** true cuando las solicitudes vienen de la API. */
  private readonly desdeApi = signal(false);
  readonly conApi = this.desdeApi.asReadonly();
  readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      const permisos = this.auth.sesion()?.permisos ?? [];
      untracked(() => {
        if (permisos.includes('parts.handle')) this.cargarJefe();
        else if (permisos.includes('parts.request')) this.cargarTecnico();
        else if (this.desdeApi()) {
          this.desdeApi.set(false);
          this.solicitudes.set(SOLICITUDES_DEMO);
          this.devoluciones.set(DEVOLUCIONES_DEMO);
          this.eventos.set(HISTORIAL_DEMO);
        }
      });
    });
  }

  /** Historial: lo que atendió el jefe en la API (entregas, rechazos, devoluciones) más los eventos locales. */
  readonly historial = computed<EventoRefaccion[]>(() => {
    if (!this.desdeApi()) return this.eventos();
    const atendidas = this.solicitudes()
      .filter((s) => s.atendida && (s.estado === 'entregada' || s.estado === 'rechazada'))
      .map((s) => ({
        fecha: s.atendida!,
        folio: s.id,
        texto: `${s.nombre} para ${s.orden} · ${s.estado === 'entregada' ? `entregada a ${s.tecnico}` : `rechazada${s.motivoRechazo ? `: ${s.motivoRechazo}` : ''}`}`,
        por: s.atendio ?? '',
      }));
    const recibidas = this.devoluciones()
      .filter((d) => d.recibida)
      .map((d) => ({
        fecha: d.recibida!.fecha,
        folio: d.id,
        texto: `${d.nombre} de ${d.orden} · devolución recibida ${ESTADOS_PIEZA[d.recibida!.estado].texto.toLowerCase()}`,
        por: d.recibida!.por,
      }));
    return [...atendidas, ...recibidas, ...this.eventos()].sort((a, b) => b.fecha.localeCompare(a.fecha));
  });

  /** Pedidos recibidos con faltantes que ya se reclamaron al proveedor. */
  readonly reclamados = signal<string[]>([]);

  readonly pendientes = computed(() => this.solicitudes().filter((s) => s.estado === 'pendiente'));
  readonly devolucionesPendientes = computed(() => this.devoluciones().filter((d) => !d.recibida));

  // ---------- Carga desde la API ----------

  /** J5 · Todas las solicitudes y las devoluciones (pendientes y recibidas). */
  cargarJefe(): void {
    forkJoin({
      solicitudes: this.http.get<{ data: SolicitudApi[] }>(`${this.api}/part-requests`, { params: { per_page: 500 } }),
      pendientes: this.http.get<{ data: DevolucionApi[] }>(`${this.api}/part-returns`, { params: { status: 'pending' } }),
      recibidas: this.http.get<{ data: DevolucionApi[] }>(`${this.api}/part-returns`, { params: { status: 'received' } }),
    }).subscribe({
      next: (r) => {
        this.ponerSolicitudes(r.solicitudes.data.map((s) => solicitudDeApi(s)));
        this.devoluciones.set([...r.pendientes.data, ...r.recibidas.data].map(devolucionDeApi));
        this.entrarApi();
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  /** T5 · Mis solicitudes y las piezas que me entregaron (para saber cuáles ya devolví). */
  cargarTecnico(): void {
    const yo = this.auth.sesion()?.nombre ?? '';
    forkJoin({
      solicitudes: this.http.get<{ data: SolicitudApi[] }>(`${this.api}/my/part-requests`, { params: { per_page: 500 } }),
      piezas: this.http.get<{ data: PiezaApi[] }>(`${this.api}/my/order-parts`),
    }).subscribe({
      next: (r) => {
        const piezas = new Map(r.piezas.data.filter((p) => p.part_request_folio).map((p) => [p.part_request_folio!, p]));
        const devueltas: Devolucion[] = [];
        const lista = r.solicitudes.data.map((api) => {
          const s = solicitudDeApi(api, yo);
          if (!s || s.estado !== 'entregada') return s;
          const p = piezas.get(s.id);
          if (!p) {
            // Ya no aparece entre sus piezas: la devolvió completa y el jefe la recibió
            devueltas.push(this.devolucionLocal(s, 'nueva', ''));
            return s;
          }
          const devolvible = p.quantity - p.returned_quantity - p.pending_return_quantity;
          if (devolvible <= 0) devueltas.push(this.devolucionLocal(s, 'nueva', ''));
          return { ...s, pieza: p.id, devolvible };
        });
        this.ponerSolicitudes(lista);
        this.devoluciones.set(devueltas);
        this.entrarApi();
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  private ponerSolicitudes(lista: (Solicitud | null)[]): void {
    this.solicitudes.set(lista.filter((s): s is Solicitud => !!s).sort((a, b) => b.fecha.localeCompare(a.fecha)));
  }

  private entrarApi(): void {
    if (!this.desdeApi()) this.eventos.set([]);
    this.desdeApi.set(true);
    this.error.set(null);
  }

  /** Dispara la petición aunque nadie se suscriba y comparte el resultado. */
  private enviar<T>(peticion: Observable<ResultadoRefaccion<T>>): Observable<ResultadoRefaccion<T>> {
    const r = peticion.pipe(
      catchError((e) => of<ResultadoRefaccion<T>>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }

  /** Reemplaza la solicitud con lo que devolvió la API (conserva lo que solo sabe el técnico). */
  private ponerSolicitud(api: SolicitudApi): Solicitud | null {
    const anterior = this.solicitudes().find((s) => s.id === api.folio);
    const s = solicitudDeApi(api, anterior?.tecnico ?? this.auth.sesion()?.nombre);
    if (!s) {
      this.solicitudes.update((lista) => lista.filter((x) => x.id !== api.folio));
      return null;
    }
    const nueva = { ...s, pieza: anterior?.pieza, devolvible: anterior?.devolvible };
    this.solicitudes.update((lista) => (anterior ? lista.map((x) => (x === anterior ? nueva : x)) : [nueva, ...lista]));
    return nueva;
  }

  private devolucionLocal(s: Solicitud, estado: EstadoPieza, motivo: string): Devolucion {
    return { id: s.id, orden: s.orden, tecnico: s.tecnico, sku: s.sku, nombre: s.nombre, cantidad: s.cantidad, segunTecnico: estado, motivo, fecha: new Date().toISOString() };
  }

  // ---------- Consultas ----------

  /** Piezas disponibles para esa orden (stock menos lo apartado para otras). */
  enStock(s: Pick<Solicitud, 'sku' | 'orden' | 'cantidad'> & { stock?: number }): number {
    if (this.inventario.buscar(s.sku)) return this.inventario.paraOrden(s.sku, s.orden);
    return s.stock ?? 0;
  }

  private anotar(folio: string, texto: string, por: string): void {
    this.eventos.update((lista) => [{ fecha: new Date().toISOString(), folio, texto, por }, ...lista]);
  }

  private cambiar(id: string, cambio: Partial<Solicitud>): Solicitud | undefined {
    this.solicitudes.update((lista) => lista.map((s) => (s.id === id ? { ...s, ...cambio } : s)));
    return this.solicitudes().find((s) => s.id === id);
  }

  /** Con la API la bitácora de la orden la escribe el servidor: se recarga la orden; sin ella se anota local. */
  private anotarEnOrden(folio: string, texto: string): void {
    if (this.desdeApi()) this.ordenes.refrescar(folio);
    else this.ordenes.anotar(folio, texto);
  }

  // ---------- Jefe (J5) ----------

  /** La pieza sale del inventario y se carga a la orden; el técnico recibe el aviso en su banco. */
  entregar(id: string, por: string): Observable<ResultadoRefaccion<Solicitud>> {
    const s = this.solicitudes().find((x) => x.id === id);
    if (!s) return of({ ok: false, mensaje: 'La solicitud ya no existe.' });
    const despues = (actual: Solicitud) => {
      this.inventario.surtir(actual.sku, actual.cantidad, actual.orden);
      this.anotarEnOrden(actual.orden, `${actual.nombre} ×${actual.cantidad} entregada a ${actual.tecnico} (${actual.id})`);
    };
    if (!this.desdeApi()) {
      const actual = this.cambiar(id, { estado: 'entregada', entregada: new Date().toISOString() })!;
      despues(actual);
      this.anotar(actual.id, `${actual.nombre} para ${actual.orden} · entregada a ${actual.tecnico}`, por);
      return of({ ok: true, valor: actual, mensaje: '' });
    }
    return this.enviar(
      this.http.post<{ message: string; data: SolicitudApi }>(`${this.api}/part-requests/${id}/deliver`, {}).pipe(
        map((r) => {
          const actual = this.ponerSolicitud(r.data) ?? s;
          despues(actual);
          return { ok: true as const, valor: actual, mensaje: r.message };
        }),
      ),
    );
  }

  rechazar(id: string, por: string, motivo = 'Rechazada por el jefe de técnicos'): Observable<ResultadoRefaccion<Solicitud>> {
    const s = this.solicitudes().find((x) => x.id === id);
    if (!s) return of({ ok: false, mensaje: 'La solicitud ya no existe.' });
    if (!this.desdeApi()) {
      const actual = this.cambiar(id, { estado: 'rechazada' })!;
      this.ordenes.anotar(actual.orden, `Solicitud ${actual.id} (${actual.nombre}) rechazada por ${por}`);
      this.anotar(actual.id, `${actual.nombre} para ${actual.orden} · rechazada`, por);
      return of({ ok: true, valor: actual, mensaje: '' });
    }
    return this.enviar(
      this.http.post<{ message: string; data: SolicitudApi }>(`${this.api}/part-requests/${id}/reject`, { reason: motivo }).pipe(
        map((r) => {
          const actual = this.ponerSolicitud(r.data) ?? s;
          this.ordenes.refrescar(actual.orden);
          return { ok: true as const, valor: actual, mensaje: r.message };
        }),
      ),
    );
  }

  /** J5.2 · Queda pedida al proveedor; si la orden está en el taller, se pausa hasta que llegue (local hasta conectar compras). */
  pedida(id: string, pedido: string, llega: string, por: string): void {
    const s = this.cambiar(id, { estado: 'pedida', pedido });
    if (!s) return;
    this.ordenes.esperarRefaccion(s.orden, `Solicitud ${s.id}: ${s.nombre} · pedido ${pedido} (llega ${llega})`);
    this.ordenes.anotar(s.orden, `${s.nombre} pedida al proveedor en ${pedido} · llega ${llega}`);
    this.anotar(s.id, `${s.nombre} para ${s.orden} · pedido en ${pedido}`, por);
  }

  /** J5.3 · Nueva o abierta regresa al stock; dañada solo se reporta. */
  recibirDevolucion(id: string, estado: EstadoPieza, por: string): Observable<ResultadoRefaccion<Devolucion>> {
    const d = this.devoluciones().find((x) => x.id === id && !x.recibida);
    if (!d) return of({ ok: false, mensaje: 'La devolución ya fue recibida.' });
    const marcar = (recibida: Devolucion['recibida']) => {
      this.devoluciones.update((lista) => lista.map((x) => (x === d ? { ...x, recibida } : x)));
      if (estado !== 'danada') this.inventario.devolver(d.sku, d.cantidad);
      return this.devoluciones().find((x) => x.id === id)!;
    };
    if (!this.desdeApi() || !d.apiId) {
      const actual = marcar({ estado, fecha: new Date().toISOString(), por });
      this.anotar(d.id, `${d.nombre} de ${d.orden} · devolución recibida ${ESTADOS_PIEZA[estado].texto.toLowerCase()}`, por);
      return of({ ok: true, valor: actual, mensaje: '' });
    }
    return this.enviar(
      this.http.post<{ message: string; data: DevolucionApi }>(`${this.api}/part-returns/${d.apiId}/receive`, { condition: CONDICION[estado] }).pipe(
        map((r) => {
          const api = devolucionDeApi(r.data);
          const actual = marcar(api.recibida ?? { estado, fecha: new Date().toISOString(), por });
          this.ordenes.refrescar(d.orden);
          return { ok: true as const, valor: actual, mensaje: r.message };
        }),
      ),
    );
  }

  // ---------- Técnico (T5) ----------

  /** T3.3 · El técnico pide una pieza o consumible para su orden; el jefe la ve en J5.1. */
  solicitar(datos: Pick<Solicitud, 'orden' | 'tecnico' | 'sku' | 'nombre' | 'cantidad' | 'urgencia' | 'nota'>): Observable<ResultadoRefaccion<Solicitud>> {
    if (!this.desdeApi()) {
      const numero = Math.max(0, ...[...this.solicitudes(), ...this.devoluciones()].map((s) => Number(s.id.slice(2)) || 0)) + 1;
      const solicitud: Solicitud = { ...datos, id: `R-${numero}`, fecha: new Date().toISOString(), estado: 'pendiente' };
      this.solicitudes.update((lista) => [solicitud, ...lista]);
      return of({ ok: true, valor: solicitud, mensaje: '' });
    }
    const producto = this.inventario.buscar(datos.sku);
    const cuerpo = {
      ...(producto?.id ? { product_id: producto.id } : { description: datos.nombre }),
      quantity: datos.cantidad,
      urgency: datos.urgencia === 'hoy' ? 'urgent' : 'normal',
      notes: datos.nota || null,
    };
    return this.enviar(
      this.http.post<{ message: string; data: SolicitudApi }>(`${this.api}/my/orders/${folioParaApi(datos.orden)}/part-requests`, cuerpo).pipe(
        map((r) => ({ ok: true as const, valor: this.ponerSolicitud(r.data)!, mensaje: r.message })),
      ),
    );
  }

  /** T5.1 · El técnico cancela una solicitud que el jefe todavía no atiende. */
  cancelar(id: string, por: string): Observable<ResultadoRefaccion> {
    const s = this.solicitudes().find((x) => x.id === id && x.estado === 'pendiente');
    if (!s) return of({ ok: false, mensaje: 'Solo puedes cancelar solicitudes pendientes.' });
    if (!this.desdeApi()) {
      this.solicitudes.update((lista) => lista.filter((x) => x.id !== id));
      this.anotar(s.id, `${s.nombre} para ${s.orden} · cancelada por el técnico`, por);
      return of({ ok: true, valor: undefined, mensaje: '' });
    }
    return this.enviar(
      this.http.post<{ message: string; data: SolicitudApi }>(`${this.api}/my/part-requests/${id}/cancel`, {}).pipe(
        map((r) => {
          this.ponerSolicitud(r.data);
          return { ok: true as const, valor: undefined, mensaje: r.message };
        }),
      ),
    );
  }

  /** T5.3 · El técnico devuelve una pieza que no se usó; el jefe confirma cómo llega (J5.3). */
  devolverPieza(s: Solicitud, estado: EstadoPieza, motivo: string): Observable<ResultadoRefaccion<Devolucion>> {
    const registrar = () => {
      const d = this.devolucionLocal(s, estado, motivo);
      this.devoluciones.update((lista) => [d, ...lista.filter((x) => x.id !== d.id)]);
      return d;
    };
    if (!this.desdeApi()) {
      const d = registrar();
      this.ordenes.anotar(s.orden, `${s.nombre} devuelta al jefe por ${s.tecnico} (${s.id})`);
      return of({ ok: true, valor: d, mensaje: '' });
    }
    if (!s.pieza || !s.devolvible) return of({ ok: false, mensaje: 'Esta pieza ya no tiene nada por devolver.' });
    return this.enviar(
      this.http
        .post<{ message: string }>(`${this.api}/my/order-parts/${s.pieza}/return`, { quantity: s.devolvible, reason: motivo, condition: CONDICION[estado] })
        .pipe(
          map((r) => {
            this.cambiar(s.id, { devolvible: 0 });
            return { ok: true as const, valor: registrar(), mensaje: r.message };
          }),
        ),
    );
  }

  // ---------- Pedidos a proveedor (locales hasta conectar compras) ----------

  registrarPedido(folio: string, texto: string, por: string): void {
    this.anotar(folio, texto, por);
  }

  reclamar(pedido: string, por: string): void {
    this.reclamados.update((lista) => [...lista, pedido]);
    this.anotar(pedido, 'Faltante reclamado al proveedor', por);
  }
}
