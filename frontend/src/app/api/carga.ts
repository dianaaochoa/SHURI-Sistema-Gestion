import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';

import { environment } from '../../environments/environment';

/**
 * Peticiones que no bloquean la pantalla (se mandan solas, sin que la persona haga clic):
 * `http.post(url, cuerpo, { context: new HttpContext().set(SIN_BLOQUEO, true) })`
 */
export const SIN_BLOQUEO = new HttpContextToken<boolean>(() => false);

/** Cuántas peticiones que guardan algo siguen en camino al servidor. */
@Injectable({ providedIn: 'root' })
export class CargaService {
  private readonly pendientes = signal(0);
  /** Hay algo guardándose: la pantalla no acepta clics hasta que termine. */
  readonly ocupado = computed(() => this.pendientes() > 0);

  empezar(): void {
    this.pendientes.update((n) => n + 1);
  }

  terminar(): void {
    this.pendientes.update((n) => Math.max(0, n - 1));
  }
}

/**
 * Evita enviar dos veces lo mismo (ej. "Registrar" pulsado varias veces): mientras una petición que
 * guarda (POST, PUT, PATCH o DELETE) va al servidor, la pantalla se bloquea con "Guardando…".
 * Las consultas (GET) no bloquean, así la lista que se actualiza cada minuto no estorba.
 */
export const cargaInterceptor: HttpInterceptorFn = (req, next) => {
  const guarda = req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS';
  if (!guarda || !req.url.startsWith(environment.apiUrl) || req.context.get(SIN_BLOQUEO)) return next(req);

  const carga = inject(CargaService);
  carga.empezar();
  return next(req).pipe(finalize(() => carga.terminar()));
};
