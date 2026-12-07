import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../acceso/auth.service';
import { mensajeDeError } from '../../api/errores-api';
import { folioParaApi } from '../../cajera/ordenes/ordenes.api';

/** Permisos que usan el asistente: el técnico (diagnóstico) y el jefe (cotización). */
const PERMISOS_IA = ['orders.repair', 'orders.quote'];

export type Probabilidad = 'high' | 'medium' | 'low';

/** Pieza del inventario que sugiere la IA, ya validada por el servidor. */
export interface PiezaSugerida {
  id: number;
  sku: string;
  name: string;
  stock: number;
  in_stock: boolean;
  sale_price: number;
}

/** POST /my/orders/{folio}/ai-diagnosis */
export interface SugerenciaDiagnostico {
  suggestion_id: number;
  faults: { description: string; probability: Probabilidad; parts: PiezaSugerida[]; missing_parts: string[] }[];
  diagnosis: string;
  failure_cause: string | null;
  labor_level: { id: number; name: string; price: number } | null;
  estimated_minutes: number | null;
  notes: string | null;
  disclaimer: string;
}

/** Renglón del borrador, en el formato de POST /quotes/{folio}/send. */
export type RenglonBorrador =
  | { type: 'part'; product_id: number; quantity: number; concept: string; sku: string; unit_price: number; subtotal: number; stock: number; out_of_stock: boolean; reason: string | null }
  | { type: 'labor'; labor_level_id: number; concept: string; unit_price: number; subtotal: number };

/** POST /quotes/{folio}/ai-draft */
export interface BorradorCotizacion {
  suggestion_id: number;
  quote_folio: string;
  items: RenglonBorrador[];
  missing_parts: string[];
  labor_source: 'technician' | 'ai' | null;
  labor_amount: number;
  parts_amount: number;
  total: number;
  customer_note: string | null;
  warnings: string[];
  disclaimer: string;
}

export type ResultadoIa<T> = { ok: true; datos: T } | { ok: false; mensaje: string };

/**
 * Asistente de IA (Gemini, a través del backend): diagnóstico asistido para el técnico y
 * borrador de cotización para el jefe. Solo sugiere; la persona revisa y confirma con el flujo normal.
 */
@Injectable({ providedIn: 'root' })
export class AsistenteIaService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly api = environment.apiUrl;

  /** true si el servidor tiene la IA configurada (GET /ai/status); los botones se ocultan si no. */
  readonly habilitado = signal(false);

  constructor() {
    effect(() => {
      const sesion = this.auth.sesion();
      untracked(() => {
        if (!sesion || !(sesion.permisos ?? []).some((p) => PERMISOS_IA.includes(p))) {
          this.habilitado.set(false);
          return;
        }
        this.http.get<{ data: { enabled: boolean } }>(`${this.api}/ai/status`).subscribe({
          next: (r) => this.habilitado.set(r.data.enabled),
          error: () => this.habilitado.set(false),
        });
      });
    });
  }

  /** T3.1 · Fallas probables, piezas, mano de obra y tiempo a partir de los síntomas. */
  sugerirDiagnostico(folio: string, hallazgos: string): Observable<ResultadoIa<SugerenciaDiagnostico>> {
    const cuerpo = { findings: hallazgos.trim().slice(0, 1000) || null };
    return this.resultado(this.http.post<{ data: SugerenciaDiagnostico }>(`${this.api}/my/orders/${folioParaApi(folio)}/ai-diagnosis`, cuerpo));
  }

  /** J3.2 · Borrador de cotización con los precios del catálogo. */
  borradorCotizacion(presupuestoFolio: string): Observable<ResultadoIa<BorradorCotizacion>> {
    return this.resultado(this.http.post<{ data: BorradorCotizacion }>(`${this.api}/quotes/${presupuestoFolio}/ai-draft`, {}));
  }

  private resultado<T>(peticion: Observable<{ data: T }>): Observable<ResultadoIa<T>> {
    return peticion.pipe(
      map((r) => ({ ok: true as const, datos: r.data })),
      catchError((e) => of({ ok: false as const, mensaje: mensajeDeError(e) })),
    );
  }
}

/** Texto de la probabilidad para la pantalla. */
export const PROBABILIDAD: Record<Probabilidad, { texto: string; tono: string }> = {
  high: { texto: 'Alta', tono: 'peligro' },
  medium: { texto: 'Media', tono: 'advertencia' },
  low: { texto: 'Baja', tono: 'info' },
};

/** 90 → "1 h 30 min", 45 → "45 min", 120 → "2 h" (el formato que captura el técnico). */
export function textoMinutos(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '0 min';
}
