import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, switchMap, timer } from 'rxjs';

import { environment } from '../../../environments/environment';
import { mensajeDeError } from '../../api/errores-api';
import { NEGOCIO } from '../../cajera/documentos/documentos.service';
import { MensajeApi, MensajeChat, mensajeDeApi } from '../../jefe/mensajes/mensajes.service';
import { PortalSesion } from '../portal-sesion';

/** Una conversación del cliente con el taller (por equipo). */
export interface ConversacionPortal {
  id: number;
  /** "#OS-…" o "" si es una conversación general. */
  folio: string;
  /** Respuestas del jefe sin leer. */
  noLeidas: number;
  ultimoEn: string | null;
  /** Ya se trajeron sus mensajes (al abrir el chat). */
  mensajes: MensajeChat[] | null;
}

interface DisponibilidadApi {
  available: boolean;
  message: string | null;
  until: string | null;
  /** Jefe de técnicos dado de alta (quien atiende el chat). */
  name?: string | null;
}

const CADA = 30_000;

/** "Pao Ramírez" → "PR" (avatar del chat). */
export const inicialesDe = (nombre: string) =>
  nombre
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/**
 * P5 · Chat del cliente con el jefe de técnicos (es la misma conversación que el jefe ve en J11).
 * GET /portal/chat cada 30 s; al abrir el chat de un equipo se traen sus mensajes y las respuestas
 * quedan leídas. Si el jefe puso "No disponible hoy", `disponible` es false y `avisoAusencia` trae su mensaje.
 */
@Injectable({ providedIn: 'root' })
export class ChatPortalService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/portal/chat`;

  readonly conversaciones = signal<ConversacionPortal[]>([]);
  readonly disponible = signal(true);
  readonly avisoAusencia = signal<string | null>(null);
  /** Nombre de quien atiende el chat; con la API es el jefe de técnicos real (sin API, el del modo demostración). */
  readonly encargado = signal(NEGOCIO.encargado);
  readonly error = signal<string | null>(null);
  readonly enviando = signal(false);
  /** Folio del chat abierto: se recarga con la consulta periódica. */
  private abierto: string | null = null;

  constructor() {
    toObservable(inject(PortalSesion).sesion)
      .pipe(
        switchMap((s) => {
          if (!s || s.temporal) {
            this.conversaciones.set([]);
            return EMPTY;
          }
          return timer(0, CADA).pipe(
            switchMap(() =>
              this.http
                .get<{ availability: DisponibilidadApi; data: { id: number; service_order_folio: string | null; unread: number; last_message_at: string | null }[] }>(this.api)
                .pipe(catchError(() => EMPTY)),
            ),
          );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((r) => {
        this.ponerDisponibilidad(r.availability);
        const antes = new Map(this.conversaciones().map((c) => [c.id, c]));
        const lista = r.data.map((c) => {
          const previa = antes.get(c.id);
          const folio = c.service_order_folio ? `#${c.service_order_folio}` : '';
          const cambio = previa?.ultimoEn !== c.last_message_at;
          return { id: c.id, folio, noLeidas: c.unread, ultimoEn: c.last_message_at, mensajes: cambio ? null : (previa?.mensajes ?? null) };
        });
        this.conversaciones.set(lista);
        if (this.abierto) this.abrir(this.abierto, false);
      });
  }

  private ponerDisponibilidad(d: DisponibilidadApi): void {
    this.disponible.set(d.available);
    this.avisoAusencia.set(d.available ? null : d.message);
    // Sin jefe dado de alta se muestra el puesto en lugar de un nombre
    this.encargado.set(d.name?.trim() || 'Jefe de técnicos');
  }

  de(folio: string): ConversacionPortal | undefined {
    return this.conversaciones().find((c) => c.folio === folio);
  }

  /** El cliente abrió el chat del equipo: se traen los mensajes (y las respuestas quedan leídas). */
  abrir(folio: string | null, forzar = true): void {
    this.abierto = folio;
    const c = folio !== null ? this.de(folio) : undefined;
    if (!c || (!forzar && c.mensajes)) return;
    this.http.get<{ availability: DisponibilidadApi; data: MensajeApi[] }>(`${this.api}/${c.id}/messages`).subscribe({
      next: (r) => {
        this.ponerDisponibilidad(r.availability);
        this.poner(c.id, { noLeidas: 0, mensajes: r.data.map(mensajeDeApi) });
      },
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  private poner(id: number, cambio: Partial<ConversacionPortal>): void {
    this.conversaciones.update((lista) => lista.map((c) => (c.id === id ? { ...c, ...cambio } : c)));
  }

  /** P5 · Escribir: si ya hay conversación de ese equipo se agrega ahí; si no, se abre una. */
  escribir(folio: string, texto: string): void {
    const body = texto.trim().slice(0, 2000);
    if (!body) return;
    this.error.set(null);
    this.enviando.set(true);
    const c = this.de(folio);
    const fin = { complete: () => this.enviando.set(false), error: (e: unknown) => (this.error.set(mensajeDeError(e)), this.enviando.set(false)) };
    if (c) {
      this.http.post<{ availability: DisponibilidadApi; data: MensajeApi }>(`${this.api}/${c.id}/messages`, { body }).subscribe({
        ...fin,
        next: (r) => {
          this.ponerDisponibilidad(r.availability);
          const actual = this.de(folio);
          this.poner(c.id, { ultimoEn: r.data.created_at, mensajes: [...(actual?.mensajes ?? []), mensajeDeApi(r.data)] });
        },
      });
      return;
    }
    this.http
      .post<{ availability: DisponibilidadApi; conversation_id: number; data: MensajeApi[] }>(this.api, { body, folio: folio ? folio.replace('#', '') : null })
      .subscribe({
        ...fin,
        next: (r) => {
          this.ponerDisponibilidad(r.availability);
          const mensajes = r.data.map(mensajeDeApi);
          const nueva: ConversacionPortal = { id: r.conversation_id, folio, noLeidas: 0, ultimoEn: mensajes.at(-1)?.fecha ?? null, mensajes };
          this.conversaciones.update((lista) => [nueva, ...lista.filter((x) => x.id !== nueva.id)]);
        },
      });
  }
}
