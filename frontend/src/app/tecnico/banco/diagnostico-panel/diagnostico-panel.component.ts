import { Component, computed, inject, input, output, signal } from '@angular/core';
import { ProductoInventario } from '../../../cajera/inventario/inventario.datos';
import { InventarioService } from '../../../cajera/inventario/inventario.service';
import { Concepto, Orden } from '../../../cajera/ordenes/ordenes.service';
import { ConfiguracionTallerService } from '../../../jefe/configuracion/configuracion.service';
import { BuscarPiezaComponent } from '../buscar-pieza/buscar-pieza.component';
import { FichaEquipoComponent } from '../ficha-equipo/ficha-equipo.component';
import { OrdenesService } from '../../../cajera/ordenes/ordenes.service';
import { evidenciasDe } from '../../../cajera/ordenes/ordenes.service';
import { AuthService } from '../../../acceso/auth.service';
import { FotosOrdenComponent } from '../../../compartido/fotos-orden/fotos-orden.component';
import { AsistenteIaService } from '../../../compartido/asistente-ia/asistente-ia.service';
import { AsistenteDiagnosticoComponent, DiagnosticoSugerido } from '../asistente-diagnostico/asistente-diagnostico.component';

export interface DiagnosticoEnviado {
  texto: string;
  resumen: string;
  causa: string;
  dificultad: string;
  tiempo: string;
  nota: string;
  conceptos: Concepto[];
  /** Nivel de mano de obra elegido: "bajo" | "medio" | "alto" */
  nivel?: string;
}

/** Causa libre de la IA ("Humedad en el puerto") → opción del select de causas. */
const CAUSA_POR_PALABRA: [RegExp, string][] = [
  [/golpe|ca[ií]da|impacto/i, 'Golpe / caída'],
  [/humedad|l[ií]quido|agua|sulfat|oxid/i, 'Humedad'],
  [/desgaste|degrad|uso prolongado|vida [uú]til/i, 'Desgaste por uso'],
  [/f[aá]brica|defecto/i, 'Falla de fábrica'],
  [/mal uso|cargador no original|manipul/i, 'Mal uso'],
  [/reparaci[oó]n previa|reparaci[oó]n anterior/i, 'Reparación previa'],
];

const CAUSAS = ['Golpe / caída', 'Humedad', 'Desgaste por uso', 'Falla de fábrica', 'Mal uso', 'Reparación previa', 'Otra'];
const DIFICULTADES = ['Baja', 'Media', 'Alta'];
/** Mano de obra estimada: el nivel del tabulador (J9) que el jefe usará para cotizar. */
const MANO_OBRA = [
  { id: 'bajo', texto: '1 h · nivel bajo', tiempo: '1 h' },
  { id: 'medio', texto: '1 h 30 min · nivel medio', tiempo: '1 h 30 min' },
  { id: 'alto', texto: '2 h o más · nivel alto', tiempo: '2 h' },
];

interface Pieza {
  producto: ProductoInventario;
  cantidad: number;
}

/** T3.1 · Diagnóstico del técnico y propuesta para cotizar. */
@Component({
  selector: 'app-diagnostico-panel',
  standalone: true,
  imports: [FichaEquipoComponent, FotosOrdenComponent, BuscarPiezaComponent, AsistenteDiagnosticoComponent],
  templateUrl: './diagnostico-panel.component.html',
  styleUrls: ['../banco-comun.css', './diagnostico-panel.component.css'],
})
export class DiagnosticoPanelComponent {
  private readonly inventario = inject(InventarioService);
  private readonly configuracion = inject(ConfiguracionTallerService);

  private readonly ordenes = inject(OrdenesService);
  private readonly ia = inject(AsistenteIaService);
  private readonly nombre = inject(AuthService).sesion()?.nombre ?? '';
  readonly orden = input.required<Orden>();

  /** El asistente solo aparece con órdenes reales de la API y la IA configurada en el servidor. */
  protected readonly conIa = computed(() => this.ia.habilitado() && this.ordenes.conApi());
  /** Piezas sugeridas que no están en el inventario cargado (no se pudieron agregar). */
  protected readonly piezasNoEncontradas = signal<string[]>([]);

  /** Fotos del técnico de esta etapa: se guardan en la orden en cuanto se toman. */
  protected readonly evidencias = computed(() => evidenciasDe(this.orden(), 'diagnostico'));
  protected subirFotos(fotos: { url: string; nombre: string }[]): void {
    this.ordenes.agregarEvidencias(this.orden().folio, 'diagnostico', fotos, this.nombre);
  }
  protected quitarFoto(id: string): void {
    this.ordenes.quitarEvidencia(this.orden().folio, id, this.nombre);
  }
  readonly enviar = output<DiagnosticoEnviado>();
  readonly sinReparacion = output<void>();
  readonly necesitoInfo = output<void>();

  protected readonly causas = CAUSAS;
  protected readonly dificultades = DIFICULTADES;
  protected readonly manoObra = MANO_OBRA;

  protected readonly falla = signal('');
  protected readonly causa = signal(CAUSAS[0]);
  protected readonly dificultad = signal('Media');
  protected readonly tiempo = signal('1 h 30 min');
  protected readonly nivel = signal('medio');
  protected readonly nota = signal('');
  protected readonly piezas = signal<Pieza[]>([]);
  protected readonly intentado = signal(false);

  protected readonly lineas = computed(() => {
    const o = this.orden();
    return [
      `Falla reportada: ${o.ficha?.falla || o.trabajo}`,
      o.ficha?.condicion ? `Condición al recibir: ${o.ficha.condicion}` : '',
      `IMEI ${o.imei || '—'} · Accesorios: ${(o.accesorios || 'ninguno').toLowerCase()}`,
    ].filter(Boolean);
  });

  protected readonly faltaFalla = computed(() => this.falla().trim().length < 10);

  protected stock(p: ProductoInventario): number {
    return this.inventario.paraOrden(p.sku, this.orden().folio);
  }

  protected agregar(p: ProductoInventario): void {
    this.piezas.update((lista) => (lista.some((x) => x.producto.sku === p.sku) ? lista : [...lista, { producto: p, cantidad: 1 }]));
  }

  protected cambiar(sku: string, cambio: number): void {
    this.piezas.update((lista) => lista.map((x) => (x.producto.sku === sku ? { ...x, cantidad: Math.max(1, x.cantidad + cambio) } : x)));
  }

  protected quitar(sku: string): void {
    this.piezas.update((lista) => lista.filter((x) => x.producto.sku !== sku));
  }

  protected elegirNivel(id: string): void {
    this.nivel.set(id);
    this.tiempo.set(MANO_OBRA.find((m) => m.id === id)?.tiempo ?? this.tiempo());
  }

  /** Pasa al formulario la falla que eligió el técnico en el asistente; él la corrige antes de enviar. */
  protected usarSugerencia(s: DiagnosticoSugerido): void {
    this.falla.set(s.texto);
    if (s.causa) this.causa.set(CAUSA_POR_PALABRA.find(([patron]) => patron.test(s.causa!))?.[1] ?? 'Otra');
    if (s.nivel && MANO_OBRA.some((m) => m.id === s.nivel)) {
      this.elegirNivel(s.nivel);
      this.dificultad.set(s.nivel === 'bajo' ? 'Baja' : s.nivel === 'alto' ? 'Alta' : 'Media');
    }
    if (s.tiempo) this.tiempo.set(s.tiempo);

    const faltantes: string[] = [];
    const piezas: Pieza[] = [];
    for (const p of s.piezas) {
      const producto = this.inventario.buscar(p.sku);
      if (producto) piezas.push({ producto, cantidad: p.cantidad });
      else faltantes.push(p.sku);
    }
    this.piezas.set(piezas);
    this.piezasNoEncontradas.set(faltantes);
  }

  protected mandar(): void {
    this.intentado.set(true);
    if (this.faltaFalla()) return;
    const nivel = MANO_OBRA.find((m) => m.id === this.nivel())!;
    const precio = this.configuracion.niveles().find((n) => n.id === nivel.id)?.precio ?? 0;
    const conceptos: Concepto[] = [
      ...this.piezas().map((x) => ({ tipo: 'refaccion' as const, descripcion: x.producto.nombre, sku: x.producto.sku, cantidad: x.cantidad, costo: x.producto.costo, precio: x.producto.precio })),
      { tipo: 'mano-obra', descripcion: 'Mano de obra', cantidad: 1, costo: 0, precio, detalle: nivel.texto },
    ];
    const texto = this.falla().trim();
    const resumen = texto.split(/[.:;]/)[0].trim().slice(0, 70);
    this.enviar.emit({ texto, resumen, causa: this.causa().toLowerCase(), dificultad: this.dificultad().toLowerCase(), tiempo: this.tiempo().trim(), nota: this.nota(), conceptos, nivel: nivel.id });
  }
}
