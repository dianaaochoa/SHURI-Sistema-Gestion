import { HttpClient } from '@angular/common/http';
import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { Observable, catchError, concat, last, map, of, shareReplay } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../../acceso/auth.service';
import { mensajeDeError } from '../../api/errores-api';
import { ConfiguracionApi, nivelesApi, nivelesDeApi, reglasDeApi, soloCambios, valoresDeReglas } from '../../administrador/configuracion.api';
import { REGLAS_TALLER, ReglasTaller } from '../../compartido/reglas-taller';

/** Renglón del tabulador de mano de obra (Figma J9). */
export interface NivelManoObra {
  id: string;
  /** id en labor_levels (con la API). */
  apiId?: number;
  nivel: string;
  tiempo: string;
  ejemplos: string;
  precio: number;
}

export interface CambioConfiguracion {
  fecha: string;
  por: string;
  texto: string;
}

/** null = guardado; texto = por qué no se guardó en el servidor. */
export type EnvioConfiguracion = Observable<string | null>;

const NIVELES_DEMO: NivelManoObra[] = [
  { id: 'adicional', nivel: 'Adicional', tiempo: 'Hasta 30 min', ejemplos: 'Trabajo extra en re-cotización', precio: 150 },
  { id: 'bajo', nivel: 'Bajo', tiempo: 'Hasta 1 h', ejemplos: 'Batería, pantalla con marco, limpieza', precio: 300 },
  { id: 'medio', nivel: 'Medio', tiempo: 'Hasta 1 h 30', ejemplos: 'Puerto de carga, conector de batería', precio: 580 },
  { id: 'alto', nivel: 'Alto', tiempo: 'Más de 1 h 30', ejemplos: 'Microsoldadura, humedad en placa', precio: 650 },
  { id: 'revision', nivel: 'Revisión / diagnóstico', tiempo: '—', ejemplos: 'Se cobra si el cliente rechaza o no hay reparación', precio: 300 },
];

/**
 * J9 · Tabulador de mano de obra y reglas del taller (el administrador las ve en AD9.4).
 * Con sesión del personal se leen de GET /settings (cualquier rol: el tablero, el cotizador y la
 * bodega usan las reglas) y se guardan con PUT /settings y PUT /labor-levels. Sin sesión, datos de prueba.
 */
@Injectable({ providedIn: 'root' })
export class ConfiguracionTallerService {
  private readonly http = inject(HttpClient);
  private readonly api = environment.apiUrl;

  readonly niveles = signal<NivelManoObra[]>(NIVELES_DEMO);
  readonly reglas = signal<ReglasTaller>({ ...REGLAS_TALLER });
  readonly cambios = signal<CambioConfiguracion[]>([]);
  /** Lo último que respondió GET /settings (la configuración del negocio lo usa también). */
  readonly respuesta = signal<ConfiguracionApi | null>(null);

  constructor() {
    const auth = inject(AuthService);
    effect(() => {
      const sesion = auth.sesion();
      untracked(() => (sesion?.id !== undefined ? this.cargar() : this.respuesta.set(null)));
    });
  }

  /** GET /settings */
  cargar(): void {
    this.http.get<ConfiguracionApi>(`${this.api}/settings`).subscribe({
      next: (r) => this.poner(r),
      error: () => undefined,
    });
  }

  private poner(r: ConfiguracionApi): void {
    const reglas = reglasDeApi(r, REGLAS_TALLER);
    Object.assign(REGLAS_TALLER, reglas);
    this.reglas.set({ ...reglas });
    if (r.labor_levels.length) this.niveles.set(nivelesDeApi(r));
    this.respuesta.set(r);
  }

  /** Precio del tabulador para "1 h 30 min · nivel medio" o "Mano de obra adicional" (J3.2 y J3.4). */
  precioDe(texto: string): number | null {
    const t = texto.toLowerCase();
    if (t.includes('adicional')) return this.niveles().find((n) => n.id === 'adicional')?.precio ?? null;
    const nivel = t.match(/nivel (\p{L}+)/u)?.[1];
    return nivel ? (this.niveles().find((n) => n.nivel.toLowerCase() === nivel)?.precio ?? null) : null;
  }

  /**
   * Guarda y deja anotado cada cambio. Devuelve los textos de lo que cambió y, con la API,
   * el envío al servidor (PUT /settings con las reglas y PUT /labor-levels con el tabulador).
   */
  guardar(niveles: NivelManoObra[], reglas: ReglasTaller, por: string): { cambios: string[]; envio: EnvioConfiguracion } {
    const cambios: string[] = [];
    const antes = this.reglas();
    const nivelesAntes = this.niveles();
    const etiquetas: Partial<Record<keyof ReglasTaller, string>> = {
      slaDiagnosticoH: 'Diagnóstico y cotización',
      vigenciaDias: 'Vigencia del presupuesto',
      garantiaDias: 'Garantía por defecto',
      garantiaDesde: 'La garantía cuenta desde',
      diasSinCobro: 'Días sin cobro en bodega',
      almacenajeDia: 'Almacenaje por día',
      despuesResguardo: `Después de ${reglas.diasResguardo} días`,
      chatAbre: 'El chat abre a las (h)',
      chatCierra: 'El chat cierra a las (h)',
    };
    for (const [clave, texto] of Object.entries(etiquetas) as [keyof ReglasTaller, string][]) {
      if (antes[clave] !== reglas[clave]) cambios.push(`${texto}: ${antes[clave]} → ${reglas[clave]}`);
    }
    const previos = new Map(nivelesAntes.map((n) => [n.id, n]));
    for (const n of niveles) {
      const p = previos.get(n.id);
      if (!p) cambios.push(`Nivel nuevo: ${n.nivel} ($${n.precio.toFixed(2)})`);
      else if (p.precio !== n.precio || p.nivel !== n.nivel || p.tiempo !== n.tiempo || p.ejemplos !== n.ejemplos) cambios.push(`Nivel ${n.nivel}: $${p.precio.toFixed(2)} → $${n.precio.toFixed(2)}`);
    }
    for (const p of nivelesAntes) if (!niveles.some((n) => n.id === p.id)) cambios.push(`Nivel quitado: ${p.nivel}`);

    const revision = niveles.find((n) => n.id === 'revision')?.precio ?? reglas.revision;
    const nuevas = { ...reglas, revision };
    this.niveles.set(niveles.map((n) => ({ ...n })));
    this.reglas.set(nuevas);
    Object.assign(REGLAS_TALLER, nuevas);
    const fecha = new Date().toISOString();
    this.cambios.update((lista) => [...cambios.map((texto) => ({ fecha, por, texto })), ...lista]);

    return { cambios, envio: this.enviar(antes, nuevas, nivelesAntes, niveles) };
  }

  private enviar(antes: ReglasTaller, reglas: ReglasTaller, nivelesAntes: NivelManoObra[], niveles: NivelManoObra[]): EnvioConfiguracion {
    if (!this.respuesta()) return of(null);
    const valores = soloCambios(valoresDeReglas(antes), valoresDeReglas(reglas));
    const peticiones: Observable<unknown>[] = [];
    if (Object.keys(valores).length) peticiones.push(this.http.put(`${this.api}/settings`, { values: valores }));
    if (JSON.stringify(nivelesApi(nivelesAntes)) !== JSON.stringify(nivelesApi(niveles))) peticiones.push(this.http.put(`${this.api}/labor-levels`, { levels: nivelesApi(niveles) }));
    if (!peticiones.length) return of(null);
    const r = concat(...peticiones).pipe(
      last(),
      map(() => {
        // Se vuelve a leer: el tabulador trae sus ids nuevos y la revisión su precio
        this.cargar();
        return null;
      }),
      catchError((e) => {
        this.cargar();
        return of(mensajeDeError(e));
      }),
      shareReplay(1),
    );
    r.subscribe();
    return r;
  }
}
