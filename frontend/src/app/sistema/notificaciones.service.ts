import { HttpClient, HttpContext } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, map, switchMap, timer } from 'rxjs';

import { environment } from '../../environments/environment';
import { AuthService, Rol } from '../acceso/auth.service';
import { SIN_BLOQUEO } from '../api/carga';

/** Marcar como leída se hace solo, al abrir: no bloquea la pantalla con "Guardando…". */
const EN_SEGUNDO_PLANO = { context: new HttpContext().set(SIN_BLOQUEO, true) };

export type TonoNotificacion = 'exito' | 'advertencia' | 'info' | 'peligro' | 'neutro';

export interface Notificacion {
  /** Número en los datos de prueba; UUID en la API. */
  id: number | string;
  titulo: string;
  detalle: string;
  leida: boolean;
  /** Ruta del SVG dentro de assets/ (se pinta con el color del tono). */
  icono: string;
  tono: TonoNotificacion;
  /** Pantalla relacionada, relativa al rol (“inventario?vista=entradas”); la abre “Ver todas las notificaciones”. */
  ruta?: string;
}

/** Aviso como lo guarda Laravel (tabla notifications, GET /notifications). */
interface NotificacionApi {
  id: string;
  read: boolean;
  created_at: string | null;
  data: { kind?: string; message?: string; service_order_folio?: string | null; stock?: number; difference?: number; [clave: string]: unknown };
}

/**
 * Avisos de prueba por rol (sin sesión de la API).
 * Los de la cajera son los de Figma C1.4 y los del técnico los de T1.2.
 */
const DEMO: Record<Rol, Omit<Notificacion, 'id'>[]> = {
  // Figma AD1.2
  administrador: [
    { titulo: 'Ana Martínez pidió restablecer su contraseña', detalle: 'Usuarios y permisos · hace 5 min', leida: false, icono: 'menu/key', tono: 'peligro', ruta: 'usuarios-y-permisos' },
    { titulo: 'Corte con faltante sin revisar', detalle: 'Caja 01 matutino · −$30.00 · hace 1 h', leida: false, icono: 'menu/receipt', tono: 'peligro', ruta: 'cortes-de-caja' },
    { titulo: 'Pago a proveedor vence en 12 días', detalle: 'Distribuidora MovilTec · $4,860.00', leida: false, icono: 'menu/truck', tono: 'advertencia', ruta: 'proveedores' },
    { titulo: 'Quedan 436 timbres', detalle: 'Te avisaremos al llegar a 50', leida: true, icono: 'menu/file', tono: 'info', ruta: 'facturacion' },
  ],
  cajera: [
    { titulo: 'PED-0123 llega hoy', detalle: 'Recíbelo en Inventario › Entrada contra pedido', leida: false, icono: 'menu/truck', tono: 'advertencia', ruta: 'inventario?vista=entradas' },
    { titulo: '#1026 está listo para entregar', detalle: 'Laura Medina · iPhone 11 · se le avisó en su portal', leida: false, icono: 'menu/package-check', tono: 'exito', ruta: 'entrega-de-equipo' },
    { titulo: 'El técnico necesita un dato', detalle: '#1029 · el PIN no funciona · Jorge ya le escribió por chat', leida: false, icono: 'menu/msg', tono: 'advertencia', ruta: 'ordenes-de-servicio?folio=1029' },
    { titulo: 'Cliente aprobó por el portal', detalle: '#1031 · cobra el restante al entregar', leida: true, icono: 'menu/receipt', tono: 'info', ruta: 'ordenes-de-servicio?folio=1031' },
  ],
  // Figma J1.2
  'jefe-tecnicos': [
    { titulo: 'Nuevo mensaje de María Hernández', detalle: '#1024 · “¿Tengo que llevar algo?” · hace 3 min', leida: false, icono: 'menu/msg', tono: 'info', ruta: 'mensajes' },
    { titulo: 'Diagnóstico listo para cotizar', detalle: '#1043 · iPhone 14 · Carlos Ruiz · hace 25 min', leida: false, icono: 'menu/receipt', tono: 'info', ruta: 'por-cotizar?folio=1043' },
    { titulo: 'Cliente aprobó el adicional', detalle: '#1029 · $530.00 · desde el portal', leida: false, icono: 'iconos/circle-check-sm', tono: 'exito', ruta: 'tablero-de-ordenes?folio=1029' },
    { titulo: 'PED-0123 llega hoy', detalle: 'Caja lo recibirá en el mostrador', leida: false, icono: 'menu/truck', tono: 'advertencia', ruta: 'refacciones' },
    { titulo: 'Garantía #0986 por dictaminar', detalle: 'Galaxy S22 Ultra · Carlos recomienda que no aplica', leida: true, icono: 'menu/shield', tono: 'neutro', ruta: 'garantias?folio=0986' },
  ],
  tecnico: [
    { titulo: 'Refacción entregada', detalle: 'Módulo USB-C S21 para #1029', leida: false, icono: 'menu/package', tono: 'exito', ruta: 'banco-de-trabajo?folio=1029' },
    { titulo: 'Cliente aprobó #1031', detalle: 'Galaxy A54 · ya puedes repararlo', leida: false, icono: 'iconos/circle-check-sm', tono: 'exito', ruta: 'banco-de-trabajo?folio=1031' },
    { titulo: 'Caja respondió tu solicitud', detalle: '#1029 · el PIN correcto es 2580', leida: true, icono: 'menu/msg', tono: 'advertencia', ruta: 'banco-de-trabajo?folio=1029' },
    { titulo: 'Jorge te pidió revisar #1024', detalle: 'Garantía · antes de las 13:00', leida: true, icono: 'menu/shield', tono: 'neutro', ruta: 'garantias' },
  ],
};

/** Cada cuánto se vuelven a pedir los avisos a la API. */
const CADA = 60_000;

/** "hace 5 min", "hace 2 h", "hace 3 días" */
function hace(iso: string | null): string {
  if (!iso) return '';
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutos < 1) return 'ahora';
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.round(horas / 24);
  return `hace ${dias} ${dias === 1 ? 'día' : 'días'}`;
}

/** Título, icono, tono y pantalla de cada tipo de aviso de la API, según el rol que lo ve. */
function presentar(n: NotificacionApi, rol: Rol): Omit<Notificacion, 'id' | 'leida' | 'detalle'> {
  const d = n.data;
  const folio = d.service_order_folio ? `?folio=${d.service_order_folio}` : '';
  switch (d.kind) {
    case 'part_requested':
      return { titulo: 'Solicitud de refacción', icono: 'menu/package', tono: 'advertencia', ruta: 'refacciones' };
    case 'part_arrived':
      return { titulo: 'Llegó tu refacción', icono: 'menu/package', tono: 'exito', ruta: 'refacciones' };
    case 'low_stock': {
      const ruta = rol === 'administrador' ? 'catalogo-y-precios' : 'inventario';
      return d.stock === 0
        ? { titulo: 'Producto agotado', icono: 'menu/warehouse', tono: 'peligro', ruta }
        : { titulo: 'Stock bajo', icono: 'menu/warehouse', tono: 'advertencia', ruta };
    }
    case 'cash_difference':
      return { titulo: `Corte con ${(d.difference ?? 0) < 0 ? 'faltante' : 'sobrante'}`, icono: 'menu/receipt', tono: 'peligro', ruta: rol === 'administrador' ? 'cortes-de-caja' : undefined };
    case 'customer_message':
      return { titulo: 'Nuevo mensaje de un cliente', icono: 'menu/msg', tono: 'info', ruta: rol === 'jefe-tecnicos' ? 'mensajes' : undefined };
    case 'devices_abandoned':
      return {
        titulo: 'Equipos en abandono',
        icono: 'menu/warehouse',
        tono: 'advertencia',
        ruta: rol === 'cajera' ? 'ordenes-de-servicio' : rol === 'jefe-tecnicos' ? 'equipos-terminados' : undefined,
      };
    case 'warranty_requested':
      return { titulo: 'Nueva solicitud de garantía', icono: 'menu/shield', tono: 'info', ruta: rol === 'jefe-tecnicos' ? `garantias${folio}` : rol === 'tecnico' ? 'garantias' : undefined };
    default:
      return { titulo: 'Aviso', icono: 'menu/bell', tono: 'neutro' };
  }
}

/**
 * Campana de avisos (C1.4, J1.2, T1.2, AD1.2). Con sesión del personal en la API se leen de
 * GET /notifications cada minuto y se marcan leídos en el servidor; sin ella, los de prueba del rol.
 */
@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;
  private readonly lista = signal<Notificacion[]>([]);
  private conApi = false;

  readonly todas = this.lista.asReadonly();
  readonly nuevas = computed(() => this.lista().filter((n) => !n.leida));

  constructor() {
    // Cada vez que cambia la sesión se cargan los avisos de ese rol (y se reinicia la consulta periódica).
    toObservable(inject(AuthService).sesion)
      .pipe(
        switchMap((sesion) => {
          this.conApi = sesion?.id !== undefined;
          if (!sesion || !this.conApi) {
            this.lista.set(sesion ? DEMO[sesion.rol].map((n, i) => ({ ...n, id: i + 1 })) : []);
            return EMPTY;
          }
          return timer(0, CADA).pipe(
            switchMap(() => this.http.get<{ data: NotificacionApi[] }>(`${this.api}/notifications`).pipe(catchError(() => EMPTY))),
            map((r) => r.data.map((n) => this.deApi(n, sesion.rol))),
          );
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((lista) => this.lista.set(lista));
  }

  private deApi(n: NotificacionApi, rol: Rol): Notificacion {
    const cuando = hace(n.created_at);
    return { ...presentar(n, rol), id: n.id, leida: n.read, detalle: [n.data.message ?? '', cuando].filter(Boolean).join(' · ') };
  }

  marcarLeida(id: number | string): void {
    const n = this.lista().find((x) => x.id === id);
    if (!n || n.leida) return;
    this.lista.update((lista) => lista.map((x) => (x.id === id ? { ...x, leida: true } : x)));
    if (this.conApi) this.http.post(`${this.api}/notifications/${id}/read`, {}, EN_SEGUNDO_PLANO).subscribe({ error: () => undefined });
  }

  marcarTodoLeido(): void {
    this.lista.update((lista) => lista.map((n) => ({ ...n, leida: true })));
    if (this.conApi) this.http.post(`${this.api}/notifications/read-all`, {}, EN_SEGUNDO_PLANO).subscribe({ error: () => undefined });
  }
}
