import { Component, HostListener, computed, inject, input, output, signal } from '@angular/core';
import { formatearDinero } from '../../../compartido/formato';
import { Cfdi, FacturacionService, MOTIVOS_CANCELACION, MotivoCancelacion, diaFactura, serieFolio } from '../../facturacion.service';

/** AD6.2 · Cancelar factura con motivo del SAT. */
@Component({
  selector: 'app-cancelar-factura',
  standalone: true,
  templateUrl: './cancelar-factura.component.html',
  styleUrls: ['../../../tecnico/banco/modal-banco.css'],
  styles: ['.solo-lectura { background: var(--color-fondo); } .solo-lectura input { color: var(--color-texto-secundario); } .aviso--advertencia .icono { color: inherit; }'],
})
export class CancelarFacturaComponent {
  private readonly servicio = inject(FacturacionService);

  readonly factura = input.required<Cfdi>();
  readonly cerrar = output<void>();
  readonly cancelada = output<string>();

  protected readonly motivos = Object.entries(MOTIVOS_CANCELACION) as [MotivoCancelacion, { texto: string; detalle: string }][];
  protected readonly motivo = signal<MotivoCancelacion>('01');
  /** Error de la API al cancelar. */
  protected readonly errorServidor = signal<string | null>(null);

  protected readonly id = computed(() => serieFolio(this.factura()));
  protected readonly subtitulo = computed(() => {
    const f = this.factura();
    return `${f.cliente} · ${f.rfc} · ${formatearDinero(f.total)} · timbrada ${diaFactura(f.fecha).toLowerCase()}`;
  });
  protected readonly sustituta = computed(() => `${serieFolio({ serie: 'A', folio: this.servicio.siguienteFolio() })} · se generará con los datos corregidos`);

  protected confirmar(): void {
    const id = this.id();
    const motivo = this.motivo();
    this.errorServidor.set(null);
    this.servicio.cancelarFactura(id, motivo).subscribe((r) => {
      if (!r.ok) {
        this.errorServidor.set(`No se canceló: ${r.mensaje}`);
        return;
      }
      this.cancelada.emit(`Factura ${id} cancelada (motivo ${motivo})${r.valor ? `; la sustituye ${r.valor}` : ''}.`);
    });
  }

  @HostListener('document:keydown.escape')
  protected alEscape(): void {
    this.cerrar.emit();
  }
}
