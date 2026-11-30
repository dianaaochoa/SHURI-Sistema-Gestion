import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, map, of, shareReplay } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService } from '../acceso/auth.service';
import { mensajeDeError } from '../api/errores-api';
import { CajaService } from '../cajera/caja.service';
import { CompraApi, ProveedorApi, compraDeApi } from '../cajera/inventario/compras.api';
import { Entrada, PROVEEDORES, redondear } from '../cajera/inventario/inventario.datos';
import { InventarioService } from '../cajera/inventario/inventario.service';

export type Condicion = 'contado' | 'credito-15' | 'credito-30';

export const CONDICIONES: Record<Condicion, { texto: string; dias: number }> = {
  contado: { texto: 'Contado', dias: 0 },
  'credito-15': { texto: 'Crédito 15 días', dias: 15 },
  'credito-30': { texto: 'Crédito 30 días', dias: 30 },
};

export interface Proveedor {
  /** id en la API. */
  id?: number;
  nombre: string;
  rfc: string;
  contacto: string;
  telefono: string;
  correo: string;
  condicion: Condicion;
  /** Límite de crédito (0 = sin crédito; con la API, Infinity = a crédito sin límite registrado). */
  limite: number;
  surte: string;
  /** Lo que se le debe según la API (compras sin pagar). */
  deuda?: number;
}

export type OrigenPago = 'transferencia' | 'caja';

export interface PagoRegistrado {
  fecha: string;
  proveedor: string;
  documento: string;
  monto: number;
  origen: OrigenPago;
  referencia: string;
  por: string;
}

/** Factura a crédito con lo pagado, el saldo y cuándo vence (AD5). */
export interface Factura {
  entrada: Entrada;
  pagado: number;
  saldo: number;
  vence: Date;
}

export type ResultadoProveedor = { ok: true; mensaje: string } | { ok: false; mensaje: string };

const DIA = 86_400_000;

/** Los tres proveedores que aparecen en Inventario (Figma AD5.1). */
const PROVEEDORES_DEMO: Proveedor[] = [
  { nombre: 'Distribuidora MovilTec', rfc: 'DMO190311AB2', contacto: 'Óscar Lara', telefono: '55 2020 3344', correo: 'ventas@moviltec.mx', condicion: 'credito-15', limite: 20000, surte: 'Accesorios y pantallas' },
  { nombre: 'Refacciones Móviles del Centro', rfc: 'RMC150822KL4', contacto: '', telefono: '', correo: 'pedidos@rmcentro.mx', condicion: 'contado', limite: 0, surte: 'Refacciones y consumibles' },
  { nombre: 'Importadora Celular GDL', rfc: 'ICG170605TR8', contacto: 'Marisol Ríos', telefono: '33 3615 2200', correo: 'pedidos@importadoragdl.mx', condicion: 'contado', limite: 0, surte: 'Fundas y cargadores' },
];

/** credit_days de la API → condición de la pantalla (0 contado, hasta 15 o más de 15 días). */
function condicionDe(dias: number | null): Condicion {
  if (!dias) return 'contado';
  return dias <= 15 ? 'credito-15' : 'credito-30';
}

function proveedorDeApi(p: ProveedorApi): Proveedor {
  const condicion = condicionDe(p.credit_days);
  return {
    id: p.id,
    nombre: p.name,
    rfc: p.rfc ?? '',
    contacto: p.contact_name ?? '',
    telefono: p.phone ?? '',
    correo: p.email ?? '',
    condicion,
    // La API no guarda límite de crédito: a crédito no se limita
    limite: condicion === 'contado' ? 0 : Number.POSITIVE_INFINITY,
    surte: p.notes ?? '',
    deuda: p.debt,
  };
}

/**
 * AD5 · Proveedores, sus condiciones de pago y lo que se les debe.
 * Con `suppliers.manage` (admin) se usa la API: GET/POST /suppliers, las compras con saldo
 * (las carga InventarioService con GET /purchases) y POST /purchases/{folio}/payments.
 * Sin ella, datos de prueba sobre las entradas de caja (C7.3).
 */
@Injectable({ providedIn: 'root' })
export class ProveedoresService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly api = environment.apiUrl;
  private readonly inventario = inject(InventarioService);
  private readonly caja = inject(CajaService);

  readonly proveedores = signal<Proveedor[]>(PROVEEDORES_DEMO);
  readonly pagos = signal<PagoRegistrado[]>([]);
  readonly error = signal<string | null>(null);

  private readonly desdeApi = signal(false);
  readonly conApi = this.desdeApi.asReadonly();

  constructor() {
    effect(() => {
      const permisos = this.auth.sesion()?.permisos ?? [];
      const id = this.auth.sesion()?.id;
      untracked(() => {
        if (id !== undefined && permisos.some((p) => ['suppliers.manage', 'purchasing.orders', 'inventory.stock_in'].includes(p))) this.cargar();
        else if (this.desdeApi()) {
          this.desdeApi.set(false);
          this.proveedores.set(PROVEEDORES_DEMO);
          this.pagos.set([]);
        }
      });
    });
  }

  /** GET /suppliers (también actualiza la lista de nombres que usan caja y el jefe). */
  cargar(): void {
    this.http.get<{ data: ProveedorApi[] }>(`${this.api}/suppliers`).subscribe({
      next: (r) => {
        this.proveedores.set(r.data.filter((p) => p.is_active).map(proveedorDeApi));
        this.inventario.ponerProveedores(r.data);
        this.desdeApi.set(true);
        this.error.set(null);
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  buscar(nombre: string): Proveedor | undefined {
    return this.proveedores().find((p) => p.nombre === nombre);
  }

  /** Días de crédito del proveedor (si no está dado de alta o es de contado, 30 días por omisión). */
  private dias(nombre: string): number {
    return CONDICIONES[this.buscar(nombre)?.condicion ?? 'credito-30'].dias || 30;
  }

  pagadoDe(documento: string): number {
    if (this.desdeApi()) return this.inventario.entradas().find((e) => e.documento === documento)?.pagado ?? 0;
    return redondear(this.pagos().filter((p) => p.documento === documento).reduce((s, p) => s + p.monto, 0));
  }

  /** Facturas con saldo, de la que vence primero a la última. Con la API: compras con saldo pendiente. */
  readonly porPagar = computed<Factura[]>(() => {
    if (this.desdeApi()) {
      return this.inventario
        .entradas()
        .filter((e) => (e.saldo ?? 0) > 0.005)
        .map((e) => ({ entrada: e, pagado: e.pagado ?? 0, saldo: e.saldo!, vence: e.vence ? new Date(e.vence) : new Date(new Date(e.fecha).getTime() + this.dias(e.proveedor) * DIA) }))
        .sort((a, b) => a.vence.getTime() - b.vence.getTime());
    }
    return this.inventario
      .entradas()
      .filter((e) => e.pago === 'credito')
      .map((e) => {
        const pagado = this.pagadoDe(e.documento);
        return { entrada: e, pagado, saldo: redondear(e.total - pagado), vence: new Date(new Date(e.fecha).getTime() + this.dias(e.proveedor) * DIA) };
      })
      .filter((f) => f.saldo > 0.005)
      .sort((a, b) => a.vence.getTime() - b.vence.getTime());
  });

  deudaDe(nombre: string): number {
    return redondear(this.porPagar().filter((f) => f.entrada.proveedor === nombre).reduce((s, f) => s + f.saldo, 0));
  }

  /** Dispara la petición aunque nadie se suscriba y comparte el resultado. */
  private mandar(peticion: Observable<ResultadoProveedor>): Observable<ResultadoProveedor> {
    const r = peticion.pipe(
      catchError((e) => of<ResultadoProveedor>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }

  /** AD5.3 · Alta de proveedor (aparece en los pedidos del jefe y en las entradas de caja). */
  registrar(p: Proveedor): Observable<ResultadoProveedor> {
    if (!this.desdeApi()) {
      this.proveedores.update((lista) => [...lista, p]);
      // Las pantallas de caja y del jefe leen la lista de nombres de Inventario.
      if (!PROVEEDORES.includes(p.nombre)) PROVEEDORES.push(p.nombre);
      return of({ ok: true, mensaje: '' });
    }
    const cuerpo = {
      name: p.nombre,
      rfc: p.rfc || null,
      contact_name: p.contacto || null,
      phone: p.telefono.replace(/\D/g, '') || null,
      email: p.correo || null,
      credit_days: CONDICIONES[p.condicion].dias,
      notes: p.surte || null,
    };
    return this.mandar(
      this.http.post<{ message: string; data: ProveedorApi }>(`${this.api}/suppliers`, cuerpo).pipe(
        map((r) => {
          this.proveedores.update((lista) => [...lista, proveedorDeApi(r.data)]);
          if (!PROVEEDORES.includes(r.data.name)) PROVEEDORES.push(r.data.name);
          return { ok: true as const, mensaje: r.message };
        }),
      ),
    );
  }

  /** AD5.2 · Pago a una factura; si sale de caja, entra al corte como "Pago a proveedor" (C10). */
  pagar(pago: Omit<PagoRegistrado, 'fecha'> & { fecha?: string }): Observable<ResultadoProveedor> {
    const registro: PagoRegistrado = { ...pago, fecha: pago.fecha ?? new Date().toISOString(), monto: redondear(pago.monto) };
    const anotar = () => this.pagos.update((lista) => [registro, ...lista]);
    if (!this.desdeApi()) {
      anotar();
      if (pago.origen === 'caja') this.caja.pagarProveedor({ proveedor: pago.proveedor, documento: pago.documento, pedido: null, monto: registro.monto });
      return of({ ok: true, mensaje: '' });
    }
    const compra = this.inventario.entradas().find((e) => e.documento === pago.documento && e.proveedor === pago.proveedor);
    if (!compra) return of({ ok: false, mensaje: `No se encontró la compra ${pago.documento}.` });
    return this.mandar(
      this.http
        .post<{ message: string; data: CompraApi }>(`${this.api}/purchases/${compra.folio}/payments`, {
          method: pago.origen === 'caja' ? 'cash' : 'transfer',
          amount: registro.monto,
          reference: pago.referencia || null,
        })
        .pipe(
          map((r) => {
            anotar();
            // La compra queda con su nuevo saldo; si salió de caja, el corte lo descuenta
            const actual = compraDeApi(r.data);
            this.inventario.entradas.update((lista) => lista.map((e) => (e.folio === compra.folio ? { ...e, pagado: actual.pagado, saldo: actual.saldo } : e)));
            if (pago.origen === 'caja') this.caja.refrescar();
            this.cargar();
            return { ok: true as const, mensaje: r.message };
          }),
        ),
    );
  }
}
