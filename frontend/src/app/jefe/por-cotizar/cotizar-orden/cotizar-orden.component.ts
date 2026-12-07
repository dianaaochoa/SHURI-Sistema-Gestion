import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../../acceso/auth.service';
import { ProductoInventario } from '../../../cajera/inventario/inventario.datos';
import { InventarioService } from '../../../cajera/inventario/inventario.service';
import { Concepto, Orden, OrdenesService, evidenciasDe } from '../../../cajera/ordenes/ordenes.service';
import { FotosOrdenComponent } from '../../../compartido/fotos-orden/fotos-orden.component';
import { formatearDinero, formatearHora } from '../../../compartido/formato';
import { atrasada, tiempoEn } from '../../etapas';
import { ConfiguracionTallerService } from '../../configuracion/configuracion.service';
import { AgregarRefaccionComponent } from '../agregar-refaccion/agregar-refaccion.component';
import { existencia } from '../existencia';
import { DatosEnvio, ResumenCotizacionComponent } from '../resumen-cotizacion/resumen-cotizacion.component';
import { AsistenteIaService, BorradorCotizacion } from '../../../compartido/asistente-ia/asistente-ia.service';
import { NIVELES_MANO_OBRA } from '../../../cajera/ordenes/ordenes.api';

/** J3.2 · Cotizar orden: diagnóstico del técnico (solo lectura), conceptos con precios y total para el cliente. */
@Component({
  selector: 'app-cotizar-orden',
  standalone: true,
  imports: [AgregarRefaccionComponent, ResumenCotizacionComponent, FotosOrdenComponent],
  templateUrl: './cotizar-orden.component.html',
  styleUrl: './cotizar-orden.component.css',
})
export class CotizarOrdenComponent implements OnInit {
  private readonly servicio = inject(OrdenesService);
  private readonly inventario = inject(InventarioService);
  private readonly jefe = inject(AuthService).sesion()?.nombre ?? '';
  private readonly configuracion = inject(ConfiguracionTallerService);

  readonly orden = input.required<Orden>();
  /** Fotos del diagnóstico del técnico y, después, las de recepción en caja. */
  protected readonly fotos = computed(() => [...evidenciasDe(this.orden(), 'diagnostico'), ...(this.orden().fotos ?? [])]);
  readonly volver = output<void>();
  readonly enviado = output<string>();
  readonly regresar = output<void>();

  protected readonly dinero = formatearDinero;
  protected readonly conceptos = signal<Concepto[]>([]);
  protected readonly agregando = signal(false);

  // ---------- Borrador con IA ----------
  private readonly ia = inject(AsistenteIaService);
  /** Solo con presupuestos reales de la API y la IA configurada en el servidor. */
  protected readonly conIa = computed(() => this.ia.habilitado() && this.servicio.conApi() && !!this.orden().presupuestoFolio);
  protected readonly generando = signal(false);
  protected readonly errorIa = signal<string | null>(null);
  protected readonly borrador = signal<BorradorCotizacion | null>(null);
  protected readonly mensajeIa = signal<string | null>(null);
  /** Conceptos que había antes de aplicar el borrador, para poder deshacerlo. */
  private anteriores: Concepto[] | null = null;

  /** Pide el borrador y reemplaza los conceptos; los precios vienen del catálogo, el jefe los revisa. */
  protected generarBorrador(): void {
    const folio = this.orden().presupuestoFolio;
    if (!folio || this.generando()) return;
    this.generando.set(true);
    this.errorIa.set(null);
    this.ia.borradorCotizacion(folio).subscribe((r) => {
      this.generando.set(false);
      if (!r.ok) {
        this.errorIa.set(r.mensaje);
        return;
      }
      this.anteriores ??= this.conceptos();
      this.borrador.set(r.datos);
      this.conceptos.set(this.conceptosDeBorrador(r.datos));
      this.mensajeIa.set(r.datos.customer_note);
    });
  }

  protected deshacerBorrador(): void {
    if (this.anteriores) this.conceptos.set(this.anteriores);
    this.anteriores = null;
    this.borrador.set(null);
    this.mensajeIa.set(null);
  }

  private conceptosDeBorrador(b: BorradorCotizacion): Concepto[] {
    const lineas: Concepto[] = b.items.map((item) => {
      if (item.type === 'part') {
        return { tipo: 'refaccion', descripcion: item.concept, sku: item.sku, cantidad: item.quantity, costo: this.inventario.buscar(item.sku)?.costo ?? 0, precio: item.unit_price };
      }
      // "nivel medio" es lo que reconoce el envío para mandar labor_level_id
      const nivel = NIVELES_MANO_OBRA[item.labor_level_id];
      return { tipo: 'mano-obra', descripcion: 'Mano de obra', cantidad: 1, costo: 0, precio: item.unit_price, detalle: nivel ? `nivel ${nivel}` : item.concept };
    });
    // Piezas fuera del inventario: el jefe pone su precio (el envío no deja mandar precios en 0)
    const fuera: Concepto[] = b.missing_parts.map((m) => ({ tipo: 'otro', descripcion: m, cantidad: 1, costo: 0, precio: 0 }));
    const i = lineas.findIndex((c) => c.tipo === 'mano-obra');
    return i < 0 ? [...lineas, ...fuera] : [...lineas.slice(0, i), ...fuera, ...lineas.slice(i)];
  }

  ngOnInit(): void {
    // Se parte de lo que sugirió el técnico; el jefe pone los precios finales.
    // La mano de obra toma el precio del tabulador según el nivel que eligió el técnico (Configuración J9).
    this.conceptos.set(
      (this.orden().diagnostico?.conceptos ?? []).map((c) => (c.tipo === 'mano-obra' ? { ...c, precio: this.configuracion.precioDe(`${c.descripcion} ${c.detalle ?? ''}`) ?? c.precio } : { ...c })),
    );
  }

  protected readonly titulo = computed(() => {
    const o = this.orden();
    const marca = o.ficha?.marca ?? (o.equipo.startsWith('iPhone') ? 'Apple' : '');
    return `Cotizar orden ${o.folio} · ${o.equipo.startsWith(marca) ? o.equipo : `${marca} ${o.equipo}`.trim()}`;
  });

  protected readonly subtitulo = computed(() => {
    const o = this.orden();
    const recibido = new Date(o.recibido);
    const dia = recibido.toDateString() === new Date().toDateString() ? 'hoy' : recibido.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
    const partes = [o.cliente.nombre, `Recibido ${dia} ${formatearHora(recibido)}`];
    if (o.diagnostico) partes.push(`Diagnóstico de ${o.tecnico.nombre} hace ${tiempoEn(o.diagnostico.fecha)}`);
    if (o.anticipo) partes.push(`Anticipo ${formatearDinero(o.anticipo)}`);
    return partes.join(' · ');
  });

  protected readonly atrasada = computed(() => atrasada(this.orden()));

  protected readonly renglones = computed(() =>
    this.conceptos().map((c) => ({ ...c, existencia: existencia(this.inventario, c, this.orden().folio), importe: c.cantidad * c.precio })),
  );

  protected cambiar(i: number, campo: 'cantidad' | 'precio' | 'costo' | 'descripcion', valor: string): void {
    this.conceptos.update((lista) =>
      lista.map((c, j) => (j !== i ? c : { ...c, [campo]: campo === 'descripcion' ? valor : Math.max(campo === 'cantidad' ? 1 : 0, Number(valor) || 0) })),
    );
  }

  protected quitar(i: number): void {
    this.conceptos.update((lista) => lista.filter((_, j) => j !== i));
  }

  protected agregarManual(): void {
    this.conceptos.update((lista) => [...lista, { tipo: 'otro', descripcion: '', cantidad: 1, costo: 0, precio: 0 }]);
  }

  protected agregarRefaccion(p: ProductoInventario): void {
    this.agregando.set(false);
    const existe = this.conceptos().findIndex((c) => c.sku === p.sku);
    if (existe >= 0) {
      this.cambiar(existe, 'cantidad', String(this.conceptos()[existe].cantidad + 1));
      return;
    }
    // Las refacciones van antes de la mano de obra, como en Figma.
    const nueva: Concepto = { tipo: 'refaccion', descripcion: p.nombre, sku: p.sku, cantidad: 1, costo: p.costo, precio: p.precio };
    this.conceptos.update((lista) => {
      const i = lista.findIndex((c) => c.tipo === 'mano-obra');
      return i < 0 ? [...lista, nueva] : [...lista.slice(0, i), nueva, ...lista.slice(i)];
    });
  }

  /** Error de la API al enviar el presupuesto. */
  protected readonly error = signal<string | null>(null);
  protected readonly enviando = signal(false);

  protected enviar(datos: DatosEnvio): void {
    const o = this.orden();
    const conceptos = this.conceptos().map((c) => ({ ...c, descripcion: c.descripcion.trim() }));
    this.error.set(null);
    this.enviando.set(true);
    this.servicio.enviarPresupuesto(o.folio, { conceptos, ...datos, por: this.jefe }).subscribe((r) => {
      this.enviando.set(false);
      if (!r.ok) {
        this.error.set(r.mensaje);
        return;
      }
      // Las piezas en existencia se apartan para esta orden (inventario local hasta el módulo de Inventario)
      let apartadas = 0;
      for (const ren of this.renglones()) {
        if (ren.existencia?.enStock && ren.sku) {
          this.inventario.apartar(ren.sku, ren.cantidad, o.folio);
          apartadas += ren.cantidad;
        }
      }
      const total = this.servicio.ordenes().find((x) => x.folio === o.folio)?.presupuesto?.total ?? 0;
      const partes = [`Presupuesto de ${o.folio} por ${formatearDinero(total)} enviado al portal de ${o.cliente.nombre.split(' ')[0]}`, 'caja recibe el aviso'];
      if (apartadas) partes.push(`${apartadas} ${apartadas === 1 ? 'pieza apartada' : 'piezas apartadas'}`);
      this.enviado.emit(partes.join(' · '));
    });
  }
}
