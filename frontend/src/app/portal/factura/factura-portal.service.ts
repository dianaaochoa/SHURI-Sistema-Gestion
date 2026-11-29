import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, map, of, shareReplay, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { FacturaApi, cfdiDeApi, receptorApi } from '../../administrador/facturacion.api';
import { Cfdi } from '../../administrador/facturacion.service';
import { mensajeDeError } from '../../api/errores-api';
import { DatosFiscales } from '../../cajera/punto-de-venta/clientes.datos';
import { PortalSesion } from '../portal-sesion';

/** Compra pagada del cliente que todavía no tiene factura. */
export interface CompraFacturable {
  folio: string;
  total: number;
  pagada: string | null;
}

export type ResultadoAutofactura = { ok: true; factura: Cfdi; mensaje: string } | { ok: false; mensaje: string };

/**
 * P4.2 · Autofactura del cliente con sesión en el portal: GET /portal/invoices (sus compras por
 * facturar y sus facturas) y POST /portal/tax-profiles + POST /portal/invoices. Simulada, sin validez fiscal.
 */
@Injectable({ providedIn: 'root' })
export class FacturaPortalService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/portal`;
  private readonly sesion = inject(PortalSesion).sesion;

  /** El administrador la puede apagar (self_invoicing_enabled). */
  readonly habilitada = signal(false);
  readonly facturables = signal<CompraFacturable[]>([]);
  readonly facturas = signal<Cfdi[]>([]);
  readonly cargada = signal(false);

  constructor() {
    effect(() => {
      const s = this.sesion();
      untracked(() => {
        if (s && !s.temporal) this.cargar();
        else {
          this.facturables.set([]);
          this.facturas.set([]);
          this.cargada.set(false);
        }
      });
    });
  }

  cargar(): void {
    this.http
      .get<{ self_invoicing_enabled: boolean; invoiceable_sales: { folio: string; total: number; paid_at: string | null }[]; data: FacturaApi[] }>(`${this.api}/invoices`)
      .subscribe({
        next: (r) => {
          this.habilitada.set(r.self_invoicing_enabled);
          this.facturables.set(r.invoiceable_sales.map((v) => ({ folio: v.folio, total: v.total, pagada: v.paid_at })));
          this.facturas.set(r.data.map(cfdiDeApi));
          this.cargada.set(true);
        },
        error: () => this.cargada.set(true),
      });
  }

  /** Guarda sus datos fiscales y factura la compra con ellos. */
  facturar(folio: string, fiscal: DatosFiscales): Observable<ResultadoAutofactura> {
    const r = this.http.post<{ data: { id: number } }>(`${this.api}/tax-profiles`, receptorApi(fiscal)).pipe(
      switchMap((perfil) => this.http.post<{ message: string; data: FacturaApi }>(`${this.api}/invoices`, { sales: [folio], tax_profile_id: perfil.data.id })),
      map((res) => {
        const factura = cfdiDeApi(res.data);
        this.facturas.update((lista) => [factura, ...lista]);
        this.facturables.update((lista) => lista.filter((v) => v.folio !== folio));
        return { ok: true as const, factura, mensaje: res.message };
      }),
      catchError((e) => of<ResultadoAutofactura>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }
}
