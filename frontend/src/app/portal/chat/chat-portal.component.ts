import { AfterViewChecked, Component, ElementRef, OnDestroy, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { REGLAS_TALLER } from '../../compartido/reglas-taller';
import { ChatPortalService, inicialesDe } from './chat-portal.service';
import { ESTADO_PORTAL, PortalService } from '../portal.service';

const DIA = 86_400_000;
export const PREGUNTAS = ['¿Ya revisaron mi equipo?', '¿Cuánto tarda la garantía?', 'Quiero revisar otra falla', 'Cambié mi número de teléfono'];

const hora = (iso: string) => new Date(iso).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
function etiquetaDia(iso: string): string {
  const f = new Date(iso);
  const hoy = new Date();
  const dias = Math.round((new Date(hoy.toDateString()).getTime() - new Date(f.toDateString()).getTime()) / DIA);
  const fecha = `${f.getDate()} ${f.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '')}`;
  return dias === 0 ? `Hoy · ${fecha}` : dias === 1 ? `Ayer · ${fecha}` : fecha;
}

/** ¿Está en horario? Si no, a qué hora se responde. */
export function enHorario(ahora = new Date()): { abierto: boolean; cuando: string } {
  // Horario del chat (P5.1, lunes a sábado): lo cambia el jefe en Configuración (J9).
  const ABRE = REGLAS_TALLER.chatAbre;
  const CIERRA = REGLAS_TALLER.chatCierra;
  const dia = ahora.getDay();
  const h = ahora.getHours();
  const abierto = dia !== 0 && h >= ABRE && h < CIERRA;
  const antesDeAbrir = dia !== 0 && h < ABRE;
  const manana = dia === 6 && h >= CIERRA ? 'el lunes' : 'mañana';
  return { abierto, cuando: antesDeAbrir ? `hoy a partir de las ${ABRE}:00` : dia === 0 ? `mañana a partir de las ${ABRE}:00` : `${manana} a partir de las ${ABRE}:00` };
}

/** P5 · Chat con el jefe de técnicos (es la misma conversación que el jefe ve en J11). */
@Component({
  selector: 'app-chat-portal',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './chat-portal.component.html',
  styleUrls: ['./chat-portal.component.css'],
})
export class ChatPortalComponent implements AfterViewChecked, OnDestroy {
  private readonly portal = inject(PortalService);
  protected readonly chat = inject(ChatPortalService);
  private readonly folio = toSignal(inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('folio') ?? '')), { initialValue: '' });
  private readonly lista = viewChild<ElementRef<HTMLElement>>('lista');
  private ultimoLargo = 0;

  /** El jefe de técnicos dado de alta (llega con la disponibilidad del chat). */
  protected readonly jefe = this.chat.encargado;
  protected readonly iniciales = computed(() => inicialesDe(this.jefe()));
  /** "Pao te responderá…"; sin nombre: "El jefe de técnicos te responderá…" */
  protected readonly primerNombre = computed(() => (this.jefe() === 'Jefe de técnicos' ? 'El jefe de técnicos' : this.jefe().split(' ')[0]));
  protected readonly preguntas = PREGUNTAS;
  protected readonly texto = signal('');
  protected readonly horario = enHorario();
  protected readonly horas = `${REGLAS_TALLER.chatAbre}:00 a ${REGLAS_TALLER.chatCierra}:00`;
  protected readonly disponible = this.chat.disponible;

  protected readonly orden = computed(() => this.portal.ordenDe(this.folio()) ?? null);
  protected readonly estado = computed(() => {
    const o = this.orden();
    if (!o) return null;
    if (o.garantia && o.estado === 'en-garantia') return { texto: o.garantia.decision ? 'Dictamen de garantía' : 'Garantía en revisión', tono: 'advertencia' };
    const e = ESTADO_PORTAL[o.estado];
    return { texto: e.texto.split(' · ')[0], tono: e.tono };
  });

  /** Mensajes agrupados por día; los del cliente dicen "Leído" si el jefe ya contestó después. */
  protected readonly dias = computed(() => {
    const o = this.orden();
    const mensajes = o ? (this.chat.de(o.folio)?.mensajes ?? []) : [];
    if (!mensajes.length) return [];
    const grupos: { dia: string; mensajes: { de: string; texto: string; hora: string; estado: string; tono?: string }[] }[] = [];
    mensajes.forEach((m, i) => {
      const dia = etiquetaDia(m.fecha);
      if (grupos.at(-1)?.dia !== dia) grupos.push({ dia, mensajes: [] });
      const contestado = mensajes.slice(i + 1).some((x) => x.de !== 'cliente');
      grupos.at(-1)!.mensajes.push({ de: m.de, texto: m.texto, hora: hora(m.fecha), estado: m.de === 'cliente' ? (contestado ? 'Leído' : 'Enviado') : '', tono: m.tono });
    });
    return grupos;
  });

  constructor() {
    // Al abrir el chat se traen los mensajes y lo que escribió el jefe queda leído (deja de salir el aviso P5.4).
    effect(() => {
      const folio = this.orden()?.folio ?? null;
      untracked(() => this.chat.abrir(folio));
    });
  }

  ngOnDestroy(): void {
    this.chat.abrir(null);
  }

  ngAfterViewChecked(): void {
    const total = this.dias().reduce((s, d) => s + d.mensajes.length, 0);
    const el = this.lista()?.nativeElement;
    if (el && total !== this.ultimoLargo) {
      this.ultimoLargo = total;
      el.scrollTop = el.scrollHeight;
    }
  }

  protected enviar(texto = this.texto()): void {
    const o = this.orden();
    const t = texto.trim();
    if (!o || !t) return;
    this.chat.escribir(o.folio, t);
    this.texto.set('');
  }

  /** La foto la recibirá la API; aquí se avisa al jefe con su nombre. */
  protected foto(input: HTMLInputElement): void {
    const f = input.files?.[0];
    input.value = '';
    if (f && f.type.startsWith('image/')) this.enviar(`Foto adjunta: ${f.name}`);
  }
}
