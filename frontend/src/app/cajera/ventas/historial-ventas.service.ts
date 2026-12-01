import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../acceso/auth.service';
import { mensajeDeError } from '../../api/errores-api';
import { InventarioService } from '../inventario/inventario.service';
import { DispositivosService } from '../punto-de-venta/dispositivos.service';
import { CATALOGO } from '../punto-de-venta/catalogo.datos';
import { CLIENTES, Cliente, PUBLICO_GENERAL } from '../punto-de-venta/clientes.datos';
import {
  DescuentoVenta,
  IVA,
  Linea,
  MetodoPago,
  NotaAplicada,
  ParteMixta,
  VentaCobrada,
  calcularTotales,
  redondear,
} from '../punto-de-venta/venta.service';

export type EstadoVenta = 'pagada' | 'devolucion-parcial' | 'devuelta' | 'cancelada';
export type FormaReembolso = 'efectivo' | 'tarjeta' | 'nota' | 'cambio';

export interface Devolucion {
  /** ISO */
  fecha: string;
  articulos: { sku: string; cantidad: number }[];
  monto: number;
  forma: FormaReembolso;
  motivo: string;
  estadoProducto: string;
  /** Con la API: folio de la devolución y de la nota de crédito que generó. */
  folio?: string;
  nota?: string;
}

export type ResultadoVenta = { ok: true; mensaje: string; nota?: string } | { ok: false; mensaje: string };

export interface VentaRegistrada {
  folio: string;
  /** ISO */
  fecha: string;
  cliente: Cliente;
  cajera: string;
  lineas: Linea[];
  descuento: DescuentoVenta | null;
  subtotal: number;
  iva: number;
  total: number;
  metodo: MetodoPago;
  recibido: number;
  cambio: number;
  referencia?: string;
  partes?: ParteMixta[];
  /** Nota de crédito que pagó parte del total (lo demás, con `metodo`). */
  nota?: NotaAplicada;
  /** Comisión de la terminal cobrada al cliente además del total. */
  comision?: number;
  /** Cobro de la entrega de una orden de servicio (C3 la muestra; se ajusta desde la orden, no aquí). */
  orden?: string;
  estado: EstadoVenta;
  devoluciones: Devolucion[];
}

/** Días que vale una nota de crédito (lo dice el comprobante de la devolución). */
export const VIGENCIA_NOTA = 90;

/** Nota de crédito (o saldo de un “cambio por otro”) que nace de una devolución. */
export interface NotaCredito {
  folio: string;
  cliente: Cliente;
  /** Venta de la que salió. */
  venta: string;
  forma: 'nota' | 'cambio';
  /** ISO */
  fecha: string;
  /** ISO */
  vence: string;
  monto: number;
  /** Lo que falta por usar. */
  saldo: number;
}

/** Días para aceptar una devolución (aviso de Figma C3.1). */
export const DIAS_DEVOLUCION = 7;

export const ESTADOS: Record<EstadoVenta, { texto: string; tono: string }> = {
  pagada: { texto: 'Pagada', tono: 'exito' },
  'devolucion-parcial': { texto: 'Devolución parcial', tono: 'advertencia' },
  devuelta: { texto: 'Devuelta', tono: 'advertencia' },
  cancelada: { texto: 'Cancelada', tono: 'neutro' },
};

export const METODOS: Record<MetodoPago, string> = {
  efectivo: 'Efectivo',
  tarjeta: 'Tarjeta',
  transferencia: 'Transferencia',
  mixto: 'Mixto',
};

export const articulosDe = (venta: VentaRegistrada) => venta.lineas.reduce((suma, l) => suma + l.cantidad, 0);

/** Piezas de un artículo que ya se devolvieron. */
export function devueltas(venta: VentaRegistrada, sku: string): number {
  return venta.devoluciones.reduce((suma, d) => suma + (d.articulos.find((a) => a.sku === sku)?.cantidad ?? 0), 0);
}

/**
 * Lo que se le regresa al cliente por `cantidad` piezas de una línea: su precio con descuento de línea,
 * la parte proporcional del descuento a toda la venta y el IVA (lo que realmente pagó).
 */
export function importeDevolucion(venta: VentaRegistrada, sku: string, cantidad: number): number {
  const linea = venta.lineas.find((l) => l.sku === sku);
  if (!linea || cantidad <= 0) return 0;
  const { subtotalLineas, subtotal } = calcularTotales(venta.lineas, venta.descuento);
  const proporcion = subtotalLineas ? subtotal / subtotalLineas : 1;
  return redondear(linea.precio * cantidad * (1 - linea.descuento / 100) * proporcion * (1 + IVA));
}

export const reembolsado = (venta: VentaRegistrada) => redondear(venta.devoluciones.reduce((suma, d) => suma + d.monto, 0));

// ---------- Datos de prueba (Figma C3.1) ----------

function lineaDe(sku: string, cantidad = 1, descuento = 0): Linea {
  const p = CATALOGO.find((producto) => producto.sku === sku)!;
  return { sku, nombre: p.nombre, precio: p.precio, cantidad, descuento, disponibles: p.disponibles };
}

const cliente = (nombre: string): Cliente => CLIENTES.find((c) => c.nombre === nombre) ?? { id: nombre, nombre };

/** Hace `dias` días a la hora dada; si hoy todavía no llega esa hora, unos minutos antes de ahora. */
function hace(dias: number, hora: string, respaldoMinutos: number): string {
  const ahora = new Date();
  const fecha = new Date(ahora);
  fecha.setDate(fecha.getDate() - dias);
  const [h, m] = hora.split(':').map(Number);
  fecha.setHours(h, m, 0, 0);
  return (fecha > ahora ? new Date(ahora.getTime() - respaldoMinutos * 60_000) : fecha).toISOString();
}

interface Demo {
  folio: string;
  fecha: string;
  cliente: Cliente;
  lineas: Linea[];
  metodo: MetodoPago;
  recibido?: number;
  referencia?: string;
  partes?: ParteMixta[];
  estado?: EstadoVenta;
  cajera?: string;
}

function venta(d: Demo): VentaRegistrada {
  const t = calcularTotales(d.lineas, null);
  const recibido = d.recibido ?? t.total;
  return {
    folio: d.folio,
    fecha: d.fecha,
    cliente: d.cliente,
    cajera: d.cajera ?? 'Ana Martínez',
    lineas: d.lineas,
    descuento: null,
    subtotal: t.subtotal,
    iva: t.iva,
    total: t.total,
    metodo: d.metodo,
    recibido,
    cambio: Math.max(0, redondear(recibido - t.total)),
    referencia: d.referencia,
    partes: d.partes,
    estado: d.estado ?? 'pagada',
    devoluciones: [],
  };
}

/** Folios, clientes, métodos y estados de Figma C3.1. Los totales salen de los productos del catálogo de prueba. */
function ventasDemo(): VentaRegistrada[] {
  const v862 = venta({
    folio: 'V-00862',
    fecha: hace(0, '13:42', 50),
    cliente: cliente('María Hernández'),
    lineas: [lineaDe('ACC-001', 2), lineaDe('ACC-020', 1, 10), lineaDe('ACC-014'), lineaDe('ACC-052')],
    metodo: 'efectivo',
    recibido: 1000,
  });
  const v860 = venta({
    folio: 'V-00860',
    fecha: hace(1, '18:10', 0),
    cliente: { id: 'jorge-salinas', nombre: 'Jorge Salinas' },
    lineas: [lineaDe('ACC-001', 2), lineaDe('ACC-014')],
    metodo: 'tarjeta',
    referencia: '771204',
    estado: 'devolucion-parcial',
  });
  v860.devoluciones.push({
    fecha: hace(0, '10:05', 120),
    articulos: [{ sku: 'ACC-014', cantidad: 1 }],
    monto: importeDevolucion(v860, 'ACC-014', 1),
    forma: 'tarjeta',
    motivo: 'Producto defectuoso',
    estadoProducto: 'Defectuoso · a proveedor',
  });
  return [
    v862,
    venta({
      folio: 'V-00861',
      fecha: hace(0, '11:48', 140),
      cliente: PUBLICO_GENERAL,
      lineas: [lineaDe('ACC-020')],
      metodo: 'transferencia',
      referencia: 'BBVA2026110311',
    }),
    v860,
    venta({ folio: 'V-00859', fecha: hace(1, '16:52', 0), cliente: PUBLICO_GENERAL, lineas: [lineaDe('ACC-052'), lineaDe('ACC-046')], metodo: 'efectivo', recibido: 400 }),
    venta({
      folio: 'V-00858',
      fecha: hace(2, '12:31', 0),
      cliente: { id: 'laura-gomez', nombre: 'Laura Gómez' },
      lineas: [lineaDe('ACC-025'), lineaDe('ACC-021'), lineaDe('ACC-001', 2)],
      metodo: 'mixto',
      partes: [
        { metodo: 'efectivo', monto: 500, referencia: '' },
        { metodo: 'tarjeta', monto: 903.6, referencia: '640112' },
      ],
    }),
    venta({ folio: 'V-00857', fecha: hace(3, '09:18', 0), cliente: PUBLICO_GENERAL, lineas: [lineaDe('ACC-001')], metodo: 'efectivo', estado: 'cancelada' }),
    venta({
      folio: 'V-00856',
      fecha: hace(4, '17:05', 0),
      cliente: { id: 'sofia-lopez', nombre: 'Sofía López' },
      lineas: [lineaDe('ACC-014'), lineaDe('ACC-052')],
      metodo: 'tarjeta',
      referencia: '552310',
      cajera: 'Luis Pérez',
    }),
  ];
}

/** Venta como la responde la API (SaleResource, docs/api/endpoints.md §11). */
interface VentaApi {
  folio: string;
  status: 'paid' | 'cancelled' | 'returned' | 'partially_returned' | string;
  cashier?: string | null;
  customer?: { id: number; name: string } | null;
  subtotal: number;
  tax: number;
  total: number;
  items: { id?: number; type: string; description: string; product_id: number | null; quantity: number; unit_price: number; discount_pct: number; returned_quantity?: number }[];
  payments: { method: 'cash' | 'card' | 'transfer' | 'credit_note'; amount: number; amount_received: number | null; card_last4: string | null; reference: string | null; credit_note_folio?: string | null }[];
  returns?: {
    folio: string;
    total: number;
    refund_method: 'cash' | 'card' | 'transfer' | 'credit_note';
    reason: string;
    credit_note_folio: string | null;
    created_at: string;
    items: { sale_item_id: number; quantity: number; amount: number; returns_to_inventory: boolean }[];
  }[];
  change: number;
  paid_at: string | null;
  created_at: string;
}

const ESTADO_DE_API: Record<string, EstadoVenta> = { paid: 'pagada', cancelled: 'cancelada', returned: 'devuelta', partially_returned: 'devolucion-parcial' };
const METODO_DE_API: Record<string, MetodoPago> = { cash: 'efectivo', card: 'tarjeta', transfer: 'transferencia', credit_note: 'efectivo' };
const REEMBOLSO_API: Record<FormaReembolso, 'cash' | 'card' | 'credit_note'> = { efectivo: 'cash', tarjeta: 'card', nota: 'credit_note', cambio: 'credit_note' };
const REEMBOLSO_DE_API: Record<string, FormaReembolso> = { cash: 'efectivo', card: 'tarjeta', transfer: 'tarjeta', credit_note: 'nota' };

/** Nota de crédito vigente como la da GET /credit-notes. */
interface NotaApi {
  folio: string;
  customer: { id: number; name: string } | null;
  sale_folio: string | null;
  amount: number;
  balance: number;
  valid_until: string | null;
  created_at: string | null;
}

/**
 * Historial de ventas (C3). Con una sesión que puede vender, las ventas salen de la API (GET /sales):
 * las que cobra el punto de venta y las entregas de equipos. Cancelar (POST /sales/{folio}/cancel),
 * devolver (POST /sales/{folio}/returns) y las notas de crédito (GET /credit-notes) también;
 * sin sesión se usan las ventas de prueba.
 */
@Injectable({ providedIn: 'root' })
export class HistorialVentasService {
  readonly ventas = signal<VentaRegistrada[]>(ventasDemo());
  /** Cajeras para el filtro (Figma: "Todas las cajeras"). */
  readonly cajeras = ['Ana Martínez', 'Luis Pérez'];
  private readonly inventario = inject(InventarioService);
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly desdeApi = signal(false);
  readonly conApi = this.desdeApi.asReadonly();
  /** Notas de crédito vigentes con saldo (con la API). */
  private readonly notasApi = signal<NotaCredito[]>([]);

  constructor() {
    // Ventas cobradas sin conexión que siguen guardadas en el equipo (la página se recargó antes de reconectar).
    const dispositivos = inject(DispositivosService);
    for (const p of dispositivos.sinConexion()) {
      if (!this.ventas().some((v) => v.folio === p.venta.folio)) this.registrar(p.venta, p.cajera, p.fecha);
    }
    // Si ya hay internet, se suben de una vez (el aviso de Punto de venta dice cuántas).
    if (dispositivos.porSincronizar() && navigator.onLine) queueMicrotask(() => dispositivos.reintentarConexion());

    // Con una sesión que puede vender, el historial sale de la API
    effect(() => {
      const permisos = this.auth.sesion()?.permisos ?? [];
      untracked(() => {
        if (permisos.includes('pos.sell')) this.cargar();
        else if (this.desdeApi()) {
          this.desdeApi.set(false);
          this.ventas.set(ventasDemo());
        }
      });
    });
  }

  /** GET /sales: la cajera ve las suyas; con reports.view, todas. */
  cargar(): void {
    this.http.get<{ data: VentaApi[] }>(`${environment.apiUrl}/sales`, { params: { per_page: 500 } }).subscribe({
      next: (r) => {
        this.ventas.set(r.data.map((v) => this.ventaDeApi(v)));
        this.desdeApi.set(true);
        this.cargarNotas();
      },
      error: () => undefined,
    });
  }

  /** GET /credit-notes: las notas vigentes con saldo, para cobrar con ellas en Punto de venta. */
  cargarNotas(): void {
    this.http.get<{ data: NotaApi[] }>(`${environment.apiUrl}/credit-notes`).subscribe({
      next: (r) =>
        this.notasApi.set(
          r.data.map((n) => ({
            folio: n.folio,
            cliente: n.customer ? { id: String(n.customer.id), nombre: n.customer.name } : PUBLICO_GENERAL,
            venta: n.sale_folio ?? '',
            forma: 'nota' as const,
            fecha: n.created_at ?? new Date().toISOString(),
            vence: n.valid_until ? new Date(`${n.valid_until}T23:59:59`).toISOString() : new Date(Date.now() + VIGENCIA_NOTA * 86_400_000).toISOString(),
            monto: n.amount,
            saldo: n.balance,
          })),
        ),
      error: () => undefined,
    });
  }

  /** Dispara la petición aunque nadie se suscriba y comparte el resultado. */
  private mandar(peticion: Observable<ResultadoVenta>): Observable<ResultadoVenta> {
    const r = peticion.pipe(
      catchError((e) => of<ResultadoVenta>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }

  /** Reemplaza la venta con la que devolvió la API y refresca stock y notas. */
  private ponerVenta(api: VentaApi): VentaRegistrada {
    const venta = this.ventaDeApi(api);
    this.ventas.update((lista) => lista.map((v) => (v.folio === venta.folio ? venta : v)));
    this.inventario.cargar();
    this.cargarNotas();
    return venta;
  }

  private ventaDeApi(v: VentaApi): VentaRegistrada {
    const lineas: Linea[] = v.items.map((i, n) => {
      const producto = i.product_id ? this.inventario.productos().find((p) => p.id === i.product_id) : undefined;
      return {
        // Las entregas de órdenes y los productos temporales no tienen SKU de inventario
        sku: producto?.sku ?? `${i.type === 'service_order' ? 'ORD' : 'TMP'}-${n + 1}`,
        nombre: i.description,
        precio: redondear(i.unit_price / (1 + IVA)),
        cantidad: i.quantity,
        descuento: i.discount_pct,
        disponibles: producto ? producto.stock : null,
        itemId: i.id,
      };
    });
    // Cada devolución, con las piezas por SKU del renglón que se devolvió
    const skuDe = new Map(v.items.map((i, n) => [i.id, lineas[n].sku]));
    const devoluciones: Devolucion[] = (v.returns ?? []).map((d) => ({
      fecha: d.created_at,
      articulos: d.items.map((x) => ({ sku: skuDe.get(x.sale_item_id) ?? '', cantidad: x.quantity })),
      monto: d.total,
      forma: REEMBOLSO_DE_API[d.refund_method] ?? 'efectivo',
      motivo: d.reason,
      estadoProducto: d.items.every((x) => x.returns_to_inventory) ? 'Buen estado · regresa a venta' : 'Defectuoso · a proveedor',
      folio: d.folio,
      nota: d.credit_note_folio ?? undefined,
    }));
    const conNota = v.payments.find((p) => p.method === 'credit_note');
    const deOrden = v.items.find((i) => i.type === 'service_order')?.description.match(/OS-[\w-]+/)?.[0];
    const pagos = v.payments.filter((p) => p.method !== 'credit_note');
    const metodo: MetodoPago = pagos.length > 1 ? 'mixto' : (METODO_DE_API[pagos[0]?.method ?? 'cash'] ?? 'efectivo');
    const partes: ParteMixta[] | undefined =
      pagos.length > 1 ? pagos.map((p) => ({ metodo: (METODO_DE_API[p.method] ?? 'efectivo') as ParteMixta['metodo'], monto: p.amount, referencia: p.reference ?? p.card_last4 ?? '' })) : undefined;
    const recibido = redondear(pagos.reduce((s, p) => s + (p.amount_received ?? p.amount), 0));
    return {
      folio: v.folio,
      fecha: v.paid_at ?? v.created_at,
      cliente: v.customer ? { id: String(v.customer.id), nombre: v.customer.name } : PUBLICO_GENERAL,
      cajera: v.cashier ?? '',
      lineas,
      descuento: null,
      subtotal: v.subtotal,
      iva: v.tax,
      total: v.total,
      metodo,
      recibido: recibido || v.total,
      cambio: v.change,
      referencia: pagos.length === 1 ? (pagos[0].reference ?? pagos[0].card_last4 ?? undefined) : undefined,
      partes,
      estado: ESTADO_DE_API[v.status] ?? 'pagada',
      devoluciones,
      orden: deOrden ? `#${deOrden}` : undefined,
      nota: conNota?.credit_note_folio ? { folio: conNota.credit_note_folio, monto: conNota.amount } : undefined,
    };
  }

  /**
   * Notas de crédito: cada devolución “en nota de crédito” o “para cambio por otro” deja un saldo al cliente
   * (folio NC-0007…) que se usa al cobrar en Punto de venta. El saldo baja con cada venta que la aplica.
   */
  readonly notas = computed<NotaCredito[]>(() => {
    if (this.desdeApi()) return this.notasApi();
    const ventas = this.ventas();
    const usado = new Map<string, number>();
    for (const v of ventas) if (v.nota && v.estado !== 'cancelada') usado.set(v.nota.folio, (usado.get(v.nota.folio) ?? 0) + v.nota.monto);
    const origen = ventas
      .flatMap((v) => v.devoluciones.map((d) => ({ v, d })))
      .filter(({ d }) => d.forma === 'nota' || d.forma === 'cambio')
      .sort((a, b) => a.d.fecha.localeCompare(b.d.fecha));
    return origen.map(({ v, d }, i) => {
      const folio = `NC-${String(6 + i + 1).padStart(4, '0')}`;
      const vence = new Date(d.fecha);
      vence.setDate(vence.getDate() + VIGENCIA_NOTA);
      return {
        folio,
        cliente: v.cliente,
        venta: v.folio,
        forma: d.forma as 'nota' | 'cambio',
        fecha: d.fecha,
        vence: vence.toISOString(),
        monto: d.monto,
        saldo: redondear(Math.max(0, d.monto - (usado.get(folio) ?? 0))),
      };
    });
  });

  /** Folio de la nota que nació de una devolución (para el comprobante). */
  folioNota(venta: VentaRegistrada, indice: number): string {
    const d = venta.devoluciones[indice];
    if (d?.nota) return d.nota;
    return this.notas().find((n) => n.venta === venta.folio && n.fecha === d.fecha)?.folio ?? 'NC-—';
  }

  /** Notas con saldo y vigentes; de un cliente o, con `folio`, la que se escaneó o escribió. */
  notasUsables(clienteId: string | null, folio?: string): NotaCredito[] {
    const hoy = new Date().toISOString();
    return this.notas().filter((n) => n.saldo > 0 && n.vence >= hoy && (folio ? n.folio === folio.trim().toUpperCase() : n.cliente.id === clienteId));
  }

  registrar(cobrada: VentaCobrada, cajera: string, fecha = new Date().toISOString()): void {
    const nueva: VentaRegistrada = {
      folio: cobrada.folio,
      fecha,
      cliente: cobrada.cliente,
      cajera,
      lineas: cobrada.lineas,
      descuento: cobrada.descuento,
      subtotal: cobrada.subtotal,
      iva: cobrada.iva,
      total: cobrada.total,
      metodo: cobrada.metodo,
      recibido: cobrada.recibido,
      cambio: cobrada.cambio,
      referencia: cobrada.referencia,
      partes: cobrada.partes,
      nota: cobrada.nota,
      comision: cobrada.comision,
      estado: 'pagada',
      devoluciones: [],
    };
    this.ventas.update((lista) => [nueva, ...lista.filter((v) => v.folio !== nueva.folio)]);
    // Lo vendido sale del inventario (los productos temporales no están en él).
    for (const l of cobrada.lineas) this.inventario.moverStock(l.sku, -l.cantidad);
  }

  /** C3 · Cancelar la venta (con la API, solo mientras siga abierto el turno en que se cobró). */
  cancelarVenta(folio: string, motivo: string): Observable<ResultadoVenta> {
    if (!this.desdeApi()) {
      this.cancelar(folio);
      return of({ ok: true, mensaje: '' });
    }
    return this.mandar(
      this.http.post<{ message: string; data: VentaApi }>(`${environment.apiUrl}/sales/${folio}/cancel`, { reason: motivo }).pipe(
        map((r) => {
          this.ponerVenta(r.data);
          return { ok: true as const, mensaje: r.message };
        }),
      ),
    );
  }

  /** C3 · Devolución de piezas: reembolso en efectivo, a la tarjeta o en nota de crédito. */
  registrarDevolucion(folio: string, devolucion: Devolucion): Observable<ResultadoVenta> {
    const venta = this.ventas().find((v) => v.folio === folio);
    if (!this.desdeApi() || !venta) {
      this.devolver(folio, devolucion);
      return of({ ok: true, mensaje: '' });
    }
    const items = devolucion.articulos
      .filter((a) => a.cantidad > 0)
      .map((a) => ({ sale_item_id: venta.lineas.find((l) => l.sku === a.sku)?.itemId, quantity: a.cantidad }));
    if (items.some((i) => !i.sale_item_id)) return of({ ok: false, mensaje: 'No se encontró el renglón de la venta; recarga el historial.' });
    return this.mandar(
      this.http
        .post<{ message: string; return: { folio: string; total: number; credit_note_folio: string | null }; data: VentaApi }>(`${environment.apiUrl}/sales/${folio}/returns`, {
          items,
          reason: devolucion.motivo.trim() || devolucion.estadoProducto,
          refund_method: REEMBOLSO_API[devolucion.forma],
          // Solo lo que vuelve en buen estado regresa a venta
          returns_to_inventory: devolucion.estadoProducto.startsWith('Buen estado'),
        })
        .pipe(
          map((r) => {
            this.ponerVenta(r.data);
            return { ok: true as const, mensaje: r.message, nota: r.return.credit_note_folio ?? undefined };
          }),
        ),
    );
  }

  cancelar(folio: string): void {
    const venta = this.ventas().find((v) => v.folio === folio);
    // Regresa al inventario lo que no se había devuelto antes.
    if (venta && venta.estado !== 'cancelada') for (const l of venta.lineas) this.inventario.moverStock(l.sku, l.cantidad - devueltas(venta, l.sku));
    this.actualizar(folio, (v) => ({ ...v, estado: 'cancelada' }));
  }

  devolver(folio: string, devolucion: Devolucion): void {
    // Solo lo que vuelve en buen estado regresa a venta; lo defectuoso va al proveedor y lo abierto se revisa antes.
    if (devolucion.estadoProducto.startsWith('Buen estado')) for (const a of devolucion.articulos) this.inventario.moverStock(a.sku, a.cantidad);
    this.actualizar(folio, (v) => {
      const devoluciones = [...v.devoluciones, devolucion];
      const conDevolucion = { ...v, devoluciones };
      const todo = v.lineas.every((l) => devueltas(conDevolucion, l.sku) >= l.cantidad);
      return { ...conDevolucion, estado: todo ? 'devuelta' : 'devolucion-parcial' };
    });
  }

  private actualizar(folio: string, cambio: (venta: VentaRegistrada) => VentaRegistrada): void {
    this.ventas.update((lista) => lista.map((v) => (v.folio === folio ? cambio(v) : v)));
  }
}
