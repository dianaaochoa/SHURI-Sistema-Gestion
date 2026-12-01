import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { AuthService } from '../../../acceso/auth.service';
import { InventarioService } from '../../../cajera/inventario/inventario.service';
import { Concepto, Orden, OrdenesService, evidenciasDe, importeConceptos } from '../../../cajera/ordenes/ordenes.service';
import { FotosOrdenComponent } from '../../../compartido/fotos-orden/fotos-orden.component';
import { formatearDinero } from '../../../compartido/formato';
import { ConfiguracionTallerService } from '../../configuracion/configuracion.service';
import { diaMes, existencia } from '../existencia';

/** J3.4 · Re-cotización: el cliente decide solo sobre lo nuevo; lo autorizado sigue en curso. */
@Component({
  selector: 'app-recotizacion',
  standalone: true,
  imports: [FotosOrdenComponent],
  templateUrl: './recotizacion.component.html',
  styleUrl: './recotizacion.component.css',
})
export class RecotizacionComponent implements OnInit {
  private readonly servicio = inject(OrdenesService);
  private readonly inventario = inject(InventarioService);
  private readonly jefe = inject(AuthService).sesion()?.nombre ?? '';
  private readonly configuracion = inject(ConfiguracionTallerService);

  readonly orden = input.required<Orden>();
  /** Fotos del daño adicional que tomó el técnico. */
  protected readonly fotos = computed(() => evidenciasDe(this.orden(), 'adicional'));
  readonly cerrar = output<void>();
  readonly enviado = output<string>();

  protected readonly dinero = formatearDinero;
  protected readonly conceptos = signal<Concepto[]>([]);

  ngOnInit(): void {
    this.conceptos.set(
      (this.orden().danoAdicional?.conceptos ?? []).map((c) => (c.tipo === 'mano-obra' ? { ...c, precio: this.configuracion.precioDe(`${c.descripcion} ${c.detalle ?? ''}`) ?? c.precio } : { ...c })),
    );
  }

  protected readonly tecnico = computed(() => this.orden().tecnico.nombre.split(' ')[0]);

  protected readonly autorizado = computed(() => {
    const p = this.orden().presupuesto;
    return p ? { fecha: diaMes(p.aprobado ?? p.enviado), texto: `${this.orden().trabajo} · ${formatearDinero(p.total)}` } : null;
  });

  protected readonly renglones = computed(() =>
    this.conceptos().map((c) => {
      const e = existencia(this.inventario, c, this.orden().folio);
      const partes = c.tipo === 'mano-obra' ? [c.detalle ?? ''] : [c.sku ?? '', e?.texto.toLowerCase() ?? '', `costo ${formatearDinero(c.costo)}`];
      return { ...c, linea: partes.filter(Boolean).join(' · ') };
    }),
  );

  protected readonly adicional = computed(() => importeConceptos(this.conceptos()));
  protected readonly nuevoTotal = computed(() => (this.orden().presupuesto?.total ?? 0) + this.adicional());

  protected cambiarPrecio(i: number, valor: string): void {
    this.conceptos.update((lista) => lista.map((c, j) => (j === i ? { ...c, precio: Math.max(0, Number(valor) || 0) } : c)));
  }

  /** Error de la API al enviar la re-cotización. */
  protected readonly error = signal<string | null>(null);

  protected enviar(): void {
    const o = this.orden();
    if (this.adicional() <= 0) return;
    this.error.set(null);
    // Los conceptos sin precio no se mandan
    const conceptos = this.conceptos().filter((c) => c.precio > 0);
    const monto = this.adicional();
    this.servicio.enviarRecotizacion(o.folio, conceptos, this.jefe).subscribe((r) => {
      if (!r.ok) {
        this.error.set(r.mensaje);
        return;
      }
      this.enviado.emit(`Re-cotización de ${o.folio} por ${formatearDinero(monto)} enviada al portal de ${o.cliente.nombre.split(' ')[0]} · ${this.tecnico()} sigue con lo autorizado`);
    });
  }
}
