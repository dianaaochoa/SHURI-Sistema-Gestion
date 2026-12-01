import { HttpClient } from '@angular/common/http';
import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, catchError, map, of, shareReplay, switchMap, timer } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../acceso/auth.service';
import { mensajeDeError } from '../../api/errores-api';
import { OrdenesService } from '../../cajera/ordenes/ordenes.service';
import { NEGOCIO } from '../../cajera/documentos/documentos.service';
import { CorreosService } from '../../compartido/correos.service';
import { blobDeDataUrl, nombreJpg } from '../../compartido/fotos-orden/imagen';

/** Un renglón del chat: lo que escribe el cliente desde su portal, lo que contesta el jefe o un estado compartido. */
export interface MensajeChat {
  de: 'cliente' | 'jefe' | 'estado' | 'foto';
  texto: string;
  /** ISO */
  fecha: string;
  /** Mensajes del jefe: el cliente ya lo vio en su portal. */
  leido?: boolean;
  /** Estado compartido (J11.1 "Estado compartido con el cliente"). */
  tono?: string;
  /** Foto del avance (J11.4): dirección de la imagen. */
  foto?: string;
}

export interface Conversacion {
  folio: string;
  cliente: string;
  mensajes: MensajeChat[];
  /** El jefe la marcó como resuelta (pasa a "Resueltos"). */
  resuelta: boolean;
  // ---- Solo con la API ----
  id?: number;
  /** Ya se trajeron todos sus mensajes; antes solo se tiene el último (vista previa de la bandeja). */
  cargada?: boolean;
  /** El cliente escribió y nadie le ha contestado (awaiting_reply). */
  esperando?: boolean;
  /** Mensajes del cliente sin leer. */
  noLeidos?: number;
  ultimoEn?: string | null;
}

export interface RespuestaRapida {
  titulo: string;
  texto: string;
  /** id en la API (quick_replies). */
  id?: number;
}

export type ResultadoChat = { ok: true; mensaje: string } | { ok: false; mensaje: string };

/** Renglón de la bandeja (vista v_message_inbox). */
interface BandejaApi {
  id: number;
  status: 'open' | 'closed';
  awaiting_reply: boolean;
  unread: number;
  customer: { id: number; name: string };
  service_order_folio: string | null;
  last_message: string | null;
  last_message_at: string | null;
}

/** Mensaje como lo entrega la API (mismo formato en el portal y para el personal). */
export interface MensajeApi {
  id: number;
  sender: 'customer' | 'staff' | 'system';
  author: string | null;
  mine: boolean;
  type: string;
  body: string;
  /** Foto del avance: enlace firmado que abre sin token. */
  photo_url?: string | null;
  read_at: string | null;
  created_at: string;
}

/** customer → cliente, staff → jefe (o foto del avance), system → estado (avisos automáticos de SHURI). */
export function mensajeDeApi(m: MensajeApi): MensajeChat {
  if (m.sender === 'customer') return { de: 'cliente', texto: m.body, fecha: m.created_at, leido: !!m.read_at };
  if (m.type === 'photo' && m.photo_url) return { de: 'foto', texto: m.body, fecha: m.created_at, leido: !!m.read_at, foto: m.photo_url };
  if (m.sender === 'staff') return { de: 'jefe', texto: m.body, fecha: m.created_at, leido: !!m.read_at };
  return { de: 'estado', texto: m.body, fecha: m.created_at, tono: 'info' };
}

/** La conversación se identifica en pantalla por el folio de la orden ("#OS-…"); si es general, por su número. */
const claveDe = (c: { id: number; service_order_folio: string | null }) => (c.service_order_folio ? `#${c.service_order_folio}` : `#CHAT-${c.id}`);

const haceMin = (minutos: number) => new Date(Date.now() - minutos * 60_000).toISOString();
const ayer = (hora: string) => {
  const f = new Date(Date.now() - 86_400_000);
  const [h, m] = hora.split(':').map(Number);
  f.setHours(h, m, 0, 0);
  return f.toISOString();
};

/** Figma J11: cinco conversaciones; dos sin responder (María y Andrés). */
const CONVERSACIONES: Conversacion[] = [
  {
    folio: '#1024',
    cliente: 'María Hernández',
    resuelta: false,
    mensajes: [
      { de: 'cliente', texto: 'Hola, ¿ya revisaron mi celular? Sigue sin cargar bien.', fecha: haceMin(8) },
      { de: 'jefe', texto: 'Hola María, soy Jorge, jefe de técnicos. Luis ya cambió el puerto y encontró que el flex de la cámara frontal está roto. Hoy te mando el costo y tú decides.', fecha: haceMin(5), leido: true },
      { de: 'estado', texto: 'En taller · daño adicional por cotizar', fecha: haceMin(5), tono: 'advertencia' },
      { de: 'cliente', texto: 'Gracias. ¿Tengo que llevar algo?', fecha: haceMin(3) },
    ],
  },
  {
    folio: '#1029',
    cliente: 'Andrés Vega',
    resuelta: false,
    mensajes: [
      { de: 'cliente', texto: 'Buenos días', fecha: haceMin(23) },
      { de: 'cliente', texto: '¿Ya revisaron lo del cargo adicional?', fecha: haceMin(22) },
    ],
  },
  {
    folio: '#1026',
    cliente: 'Laura Medina',
    resuelta: false,
    mensajes: [
      { de: 'cliente', texto: '¿Cómo va mi iPhone?', fecha: haceMin(70) },
      { de: 'jefe', texto: 'Ya está listo, puedes pasar hoy.', fecha: haceMin(55), leido: true },
    ],
  },
  {
    folio: '#1043',
    cliente: 'Jorge Salinas',
    resuelta: true,
    mensajes: [
      { de: 'jefe', texto: 'Carlos ya tiene el diagnóstico; hoy te llega la cotización a tu portal.', fecha: ayer('17:40'), leido: true },
      { de: 'cliente', texto: 'Gracias, quedo atento a la cotización', fecha: ayer('17:52') },
    ],
  },
  {
    folio: '#1037',
    cliente: 'Fernanda Ríos',
    resuelta: true,
    mensajes: [
      { de: 'jefe', texto: 'Tu Huawei no tiene reparación; se devuelve como llegó. Puedes pasar cuando gustes.', fecha: ayer('12:10'), leido: true },
      { de: 'cliente', texto: 'Entendido, paso por él el sábado', fecha: ayer('12:30') },
    ],
  },
];

/** Figma J11.2 */
const RAPIDAS: RespuestaRapida[] = [
  { titulo: 'Garantía en revisión', texto: 'Ya tengo el reporte del técnico; hoy te confirmo si aplica la garantía.' },
  { titulo: 'Qué traer', texto: 'No, solo tu folio cuando pases por él. Si aplica la garantía, la reparación no tiene costo.' },
  { titulo: 'Listo para recoger', texto: 'Tu equipo ya está listo. Puedes pasar por él con tu folio e identificación.' },
  { titulo: 'Cotización enviada', texto: 'Te envié la cotización a tu portal; ahí puedes autorizarla o rechazarla.' },
  { titulo: 'Necesitamos un accesorio', texto: '¿Nos puedes traer tu cargador para hacer la prueba de carga?' },
];

/** Cada cuánto se revisa la bandeja (y la conversación abierta). */
const CADA = 30_000;

/**
 * J11 · Chat con los clientes (desde el botón "Contactar" de su portal).
 * Con sesión del personal con `chat.reply` se usa la API (GET /conversations cada 30 s,
 * mensajes, respuestas, cerrar y disponibilidad); sin ella, las conversaciones de prueba.
 * El lado del cliente (P5) vive en `ChatPortalService`.
 */
@Injectable({ providedIn: 'root' })
export class MensajesService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;
  private readonly ordenes = inject(OrdenesService);
  private readonly correos = inject(CorreosService);

  readonly conversaciones = signal<Conversacion[]>(CONVERSACIONES);
  readonly rapidas = signal<RespuestaRapida[]>(RAPIDAS);
  /** J11.5: con "Disponible hoy" apagado, el portal avisa que se responde mañana. */
  readonly disponible = signal(true);
  readonly error = signal<string | null>(null);

  private readonly desdeApi = signal(false);
  readonly conApi = this.desdeApi.asReadonly();
  /** La conversación que el jefe tiene abierta: se recarga junto con la bandeja. */
  private abierta: string | null = null;

  constructor() {
    toObservable(inject(AuthService).sesion)
      .pipe(
        switchMap((sesion) => {
          const conChat = sesion?.id !== undefined && (sesion.permisos ?? []).includes('chat.reply');
          if (!conChat) {
            if (this.desdeApi()) {
              this.desdeApi.set(false);
              this.conversaciones.set(CONVERSACIONES);
              this.rapidas.set(RAPIDAS);
            }
            return EMPTY;
          }
          this.cargarRapidas();
          return timer(0, CADA).pipe(switchMap(() => this.http.get<{ data: BandejaApi[] }>(`${this.api}/conversations`).pipe(catchError(() => EMPTY))));
        }),
        takeUntilDestroyed(inject(DestroyRef)),
      )
      .subscribe((r) => this.ponerBandeja(r.data));
  }

  private cargarRapidas(): void {
    this.http.get<{ data: { id: number; title: string; body: string }[] }>(`${this.api}/quick-replies`).subscribe({
      next: (r) => {
        if (r.data.length) this.rapidas.set(r.data.map((q) => ({ id: q.id, titulo: q.title, texto: q.body })));
      },
      error: () => undefined,
    });
  }

  /** Une la bandeja con lo que ya se tenía: conserva los mensajes cargados si no hubo nada nuevo. */
  private ponerBandeja(filas: BandejaApi[]): void {
    const antes = new Map(this.desdeApi() ? this.conversaciones().map((c) => [c.folio, c]) : []);
    const recargar: string[] = [];
    const lista = filas.map((f) => {
      const folio = claveDe(f);
      const previa = antes.get(folio);
      const cambio = previa?.ultimoEn !== f.last_message_at;
      const base: Conversacion = {
        id: f.id,
        folio,
        cliente: f.customer.name,
        resuelta: f.status === 'closed',
        esperando: f.awaiting_reply,
        noLeidos: f.unread,
        ultimoEn: f.last_message_at,
        cargada: false,
        mensajes: [{ de: f.awaiting_reply ? 'cliente' : 'jefe', texto: f.last_message ?? '', fecha: f.last_message_at ?? new Date().toISOString(), leido: true }],
      };
      // Conserva lo cargado; la abierta con mensajes nuevos se vuelve a pedir completa
      // (también si se abrió desde la URL antes de que llegara la bandeja)
      if (folio === this.abierta && (cambio || !previa?.cargada)) recargar.push(folio);
      if (previa?.cargada && (!cambio || folio === this.abierta)) return { ...base, cargada: true, mensajes: previa.mensajes };
      return base;
    });
    this.conversaciones.set(lista);
    this.desdeApi.set(true);
    for (const folio of recargar) this.abrir(folio);
  }

  /** Mensajes del cliente después de la última respuesta del jefe. */
  pendientes(c: Conversacion): number {
    if (c.resuelta) return 0;
    if (c.id && !c.cargada) return c.esperando ? Math.max(1, c.noLeidos ?? 0) : 0;
    let n = 0;
    for (let i = c.mensajes.length - 1; i >= 0 && c.mensajes[i].de === 'cliente'; i--) n++;
    return n;
  }

  readonly sinResponder = computed(() => this.conversaciones().filter((c) => this.pendientes(c) > 0));

  private cambiar(folio: string, cambio: (c: Conversacion) => Conversacion): void {
    this.conversaciones.update((lista) => lista.map((c) => (c.folio === folio ? cambio(c) : c)));
  }

  /** J11.1 · El jefe abre la conversación: se traen todos sus mensajes y los del cliente quedan leídos. */
  abrir(folio: string | null): void {
    this.abierta = folio;
    const c = folio ? this.conversaciones().find((x) => x.folio === folio) : undefined;
    if (!this.desdeApi() || !c?.id) return;
    this.http.get<{ data: MensajeApi[] }>(`${this.api}/conversations/${c.id}/messages`).subscribe({
      next: (r) => this.cambiar(c.folio, (x) => ({ ...x, cargada: true, noLeidos: 0, mensajes: r.data.map(mensajeDeApi) })),
      error: (e) => this.error.set(mensajeDeError(e)),
    });
  }

  /** Dispara la petición aunque nadie se suscriba y comparte el resultado. */
  private mandar(peticion: Observable<ResultadoChat>): Observable<ResultadoChat> {
    const r = peticion.pipe(
      catchError((e) => of<ResultadoChat>({ ok: false, mensaje: mensajeDeError(e) })),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }

  /** El mensaje le llega al cliente en su chat del portal; la conversación deja de estar resuelta si lo estaba. */
  enviar(folio: string, mensaje: Omit<MensajeChat, 'fecha'>): Observable<ResultadoChat> {
    const c = this.conversaciones().find((x) => x.folio === folio);
    if (this.desdeApi() && c?.id) {
      // El estado compartido va como mensaje de texto; las fotos van por enviarFoto()
      const body = mensaje.de === 'estado' ? `Estado de tu equipo: ${mensaje.texto}` : mensaje.texto;
      return this.mandar(
        this.http.post<{ data: MensajeApi }>(`${this.api}/conversations/${c.id}/messages`, { body }).pipe(
          map((r) => {
            this.cambiar(folio, (x) => ({ ...x, resuelta: false, esperando: false, ultimoEn: r.data.created_at, mensajes: [...x.mensajes, mensajeDeApi(r.data)] }));
            return { ok: true as const, mensaje: 'Mensaje enviado.' };
          }),
        ),
      );
    }
    this.cambiar(folio, (x) => ({ ...x, resuelta: false, mensajes: [...x.mensajes, { ...mensaje, fecha: new Date().toISOString() }] }));
    // P6 · “Tienes una respuesta del taller” cuando contesta el jefe (con la API lo manda el servidor).
    const o = mensaje.de === 'jefe' ? this.ordenes.ordenes().find((x) => x.folio === folio) : undefined;
    const para = o?.cliente.correo;
    if (o && para) import('../../compartido/correos').then(({ CORREOS }) => this.correos.enviar(CORREOS.respuesta({ para, nombre: o.cliente.nombre, folio, jefe: NEGOCIO.encargado, texto: mensaje.texto })));
    return of({ ok: true, mensaje: '' });
  }

  /**
   * J11.4 · Foto del avance: el jefe le manda una foto al cliente (POST /conversations/{id}/photos).
   * Solo va del taller al cliente; el texto que estaba escribiendo va como pie de foto.
   */
  enviarFoto(folio: string, foto: { url: string; nombre: string }, pie: string): Observable<ResultadoChat> {
    const c = this.conversaciones().find((x) => x.folio === folio);
    if (!this.desdeApi() || !c?.id) {
      this.cambiar(folio, (x) => ({ ...x, resuelta: false, mensajes: [...x.mensajes, { de: 'foto', texto: pie || 'Foto del avance', foto: foto.url, fecha: new Date().toISOString() }] }));
      return of({ ok: true, mensaje: '' });
    }
    if (!folio) return of({ ok: false, mensaje: 'Las fotos se envían en el chat de un equipo (con folio).' });
    const datos = new FormData();
    datos.append('photo', blobDeDataUrl(foto.url), nombreJpg(foto.nombre));
    if (pie.trim()) datos.append('caption', pie.trim());
    return this.mandar(
      this.http.post<{ data: MensajeApi }>(`${this.api}/conversations/${c.id}/photos`, datos).pipe(
        map((r) => {
          this.cambiar(folio, (x) => ({ ...x, resuelta: false, esperando: false, ultimoEn: r.data.created_at, mensajes: [...x.mensajes, mensajeDeApi(r.data)] }));
          return { ok: true as const, mensaje: 'Foto enviada.' };
        }),
      ),
    );
  }

  /** P5 · El cliente escribe desde su portal (datos de prueba; con la API es `ChatPortalService`). */
  escribirCliente(folio: string, cliente: string, texto: string): void {
    texto = texto.trim().slice(0, 500);
    if (!texto) return;
    const nuevo: MensajeChat = { de: 'cliente', texto, fecha: new Date().toISOString() };
    if (this.conversaciones().some((c) => c.folio === folio)) this.cambiar(folio, (c) => ({ ...c, resuelta: false, mensajes: [...c.mensajes, nuevo] }));
    else this.conversaciones.update((lista) => [{ folio, cliente, resuelta: false, mensajes: [nuevo] }, ...lista]);
  }

  /** P5 · El cliente abrió su chat: lo que escribió el jefe queda como leído (datos de prueba). */
  marcarLeidos(folio: string): void {
    const c = this.conversaciones().find((x) => x.folio === folio);
    if (c?.mensajes.some((m) => m.de === 'jefe' && !m.leido)) this.cambiar(folio, (x) => ({ ...x, mensajes: x.mensajes.map((m) => (m.de === 'jefe' ? { ...m, leido: true } : m)) }));
  }

  /**
   * Marcar como resuelta cierra la conversación en la API (POST /conversations/{id}/close).
   * No hay "reabrir": se reabre sola cuando el cliente vuelve a escribir.
   */
  alternarResuelta(folio: string): void {
    const c = this.conversaciones().find((x) => x.folio === folio);
    if (!c) return;
    if (this.desdeApi() && c.id) {
      if (c.resuelta) return;
      this.http.post(`${this.api}/conversations/${c.id}/close`, {}).subscribe({
        next: () => this.cambiar(folio, (x) => ({ ...x, resuelta: true, esperando: false })),
        error: (e) => this.error.set(mensajeDeError(e)),
      });
      return;
    }
    this.cambiar(folio, (x) => ({ ...x, resuelta: !x.resuelta }));
  }

  /** J11.5 · "No disponible hoy": el portal le avisa al cliente (PUT /chat/availability). */
  cambiarDisponible(disponible: boolean): void {
    this.disponible.set(disponible);
    if (!this.desdeApi()) return;
    this.http.put(`${this.api}/chat/availability`, { available: disponible }).subscribe({
      error: (e) => {
        this.disponible.set(!disponible);
        this.error.set(mensajeDeError(e));
      },
    });
  }

  /** J9 · Las respuestas rápidas se editan en el navegador (la API solo las lista). */
  cambiarRapida(i: number, campo: 'titulo' | 'texto', valor: string): void {
    this.rapidas.update((lista) => lista.map((r, j) => (j === i ? { ...r, [campo]: valor } : r)));
  }
}
