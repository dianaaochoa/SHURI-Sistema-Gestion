import { AfterViewInit, Component, ElementRef, HostListener, computed, inject, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../acceso/auth.service';
import { CampoDineroDirective } from '../../compartido/campo-dinero.directive';
import { formatearDinero, formatearFechaCorta, formatearHora } from '../../compartido/formato';
import { CajaService, NombreTurno } from '../caja.service';

/** C1.3 · Abrir turno de caja (modal): la cajera escribe el total del fondo inicial (sin contar por denominación). */
@Component({
  selector: 'app-abrir-turno',
  standalone: true,
  imports: [FormsModule, CampoDineroDirective],
  templateUrl: './abrir-turno.component.html',
  styleUrl: './abrir-turno.component.css',
})
export class AbrirTurnoComponent implements AfterViewInit {
  readonly cerrar = output<void>();

  private readonly caja = inject(CajaService);
  private readonly router = inject(Router);
  /** Turno que otra cajera dejó abierto: hasta su corte no se puede abrir otro. */
  protected readonly ajeno = this.caja.ajeno;
  protected hora(iso: string): string {
    return formatearHora(new Date(iso));
  }
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly sesion = inject(AuthService).sesion();
  protected readonly cajera = this.sesion?.nombre ?? '';
  protected readonly cajas = this.caja.cajas;
  protected readonly fondoAsignado = this.caja.fondoAsignado;

  protected readonly fecha = formatearFechaCorta(new Date());
  protected readonly turnos: NombreTurno[] = ['Matutino', 'Vespertino', 'Completo'];
  /** Su caja asignada en Usuarios, si está activa y libre; si no, la primera caja libre. */
  protected cajaElegida = this.cajaSugerida();
  /** Su turno asignado en Usuarios; si no tiene, según la hora (antes de las 14:00, matutino). Lo puede cambiar si cubre a alguien. */
  protected turnoElegido: NombreTurno = this.sesion?.turno ?? (new Date().getHours() < 14 ? 'Matutino' : 'Vespertino');
  /** El turno preseleccionado viene de su asignación (para mostrarlo en la pantalla). */
  protected readonly turnoAsignado = this.sesion?.turno ?? null;

  private cajaSugerida(): string {
    const registros = this.caja.ocupacion();
    const libre = (nombre: string) => !registros.find((r) => r.nombre === nombre)?.abierto;
    const asignada = registros.find((r) => r.id === this.sesion?.cajaId)?.nombre;
    if (asignada && libre(asignada)) return asignada;
    return this.cajas.find(libre) ?? this.cajas[0];
  }

  /** Total del fondo inicial que escribe la cajera. */
  protected readonly fondo = signal<number | null>(null);
  protected readonly total = computed(() => this.fondo() ?? 0);
  protected readonly diferencia = computed(() => this.total() - this.fondoAsignado);
  protected readonly dinero = formatearDinero;

  ngAfterViewInit(): void {
    this.elemento.nativeElement.querySelector<HTMLInputElement>('#fondo-inicial')?.focus();
  }

  protected readonly abriendo = signal(false);
  /** Error de la API (por ejemplo, la caja ya la abrió otra cajera). */
  protected readonly error = signal<string | null>(null);

  abrir(): void {
    if (!this.total() || this.abriendo()) return;
    this.abriendo.set(true);
    this.error.set(null);
    this.caja.abrirTurno({ caja: this.cajaElegida, turno: this.turnoElegido, fondo: this.total() }).subscribe((r) => {
      this.abriendo.set(false);
      if (r.ok) this.cerrar.emit();
      else this.error.set(r.mensaje);
    });
  }

  protected irACorte(): void {
    this.cerrar.emit();
    this.router.navigateByUrl('/cajera/corte-de-caja');
  }

  @HostListener('document:keydown.escape')
  protected alPresionarEsc(): void {
    this.cerrar.emit();
  }
}
