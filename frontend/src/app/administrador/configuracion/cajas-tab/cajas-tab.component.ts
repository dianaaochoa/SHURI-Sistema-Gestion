import { Component, computed, inject, signal } from '@angular/core';
import { CajaService } from '../../../cajera/caja.service';
import { formatearDinero } from '../../../compartido/formato';
import { BANCOS, CajaConfig, ConfiguracionService } from '../../configuracion.service';

/** AD9.2 · Cajas (alta, edición y desactivación), formas de pago y datos para transferencias. */
@Component({
  selector: 'app-cajas-tab',
  standalone: true,
  templateUrl: './cajas-tab.component.html',
  styleUrls: ['../configuracion.css'],
  styles: ['.agregar { align-self: flex-start; } .clabe { font-family: monospace; letter-spacing: 1px; } .comision { width: 90px; } .acciones { display: flex; gap: 12px; white-space: nowrap; } .inactiva td { opacity: .6; }'],
})
export class CajasTabComponent {
  protected readonly s = inject(ConfiguracionService);
  private readonly caja = inject(CajaService);

  protected readonly c = this.s.borrador;
  protected readonly bancos = BANCOS;
  /** Caja que se está editando en la tabla. */
  protected readonly editando = signal<number | null>(null);
  /** La CLABE se ve tapada hasta que se escribe otra. */
  protected readonly cambiandoClabe = signal(false);

  protected readonly filas = computed(() => {
    const ocupacion = this.caja.ocupacion();
    const mio = this.caja.turnoDeCaja();
    return this.c().cajas.map((k, i) => {
      // Con la API: el turno abierto de cada caja (de cualquier cajera); sin API: solo el mío
      const abierto = k.id ? ocupacion.find((r) => r.id === k.id)?.abierto : mio && mio.caja === k.nombre ? mio : null;
      const estado = !k.activa
        ? { texto: 'Desactivada', tono: 'neutro' }
        : !k.id
          ? { texto: 'Nueva · se crea al guardar', tono: 'info' }
          : abierto
            ? { texto: `Abierta · ${abierto.turno.toLowerCase()}${abierto.cajera ? ` · ${abierto.cajera}` : ''}`, tono: 'exito' }
            : { texto: 'Cerrada', tono: 'neutro' };
      return { k, i, fondo: formatearDinero(k.fondo), estado, ocupada: !!abierto };
    });
  });

  protected readonly clabeTapada = computed(() => `•••• •••• •••• ${this.c().transferencia.clabe.slice(-4)}`);
  protected readonly clabeValida = computed(() => /^\d{18}$/.test(this.c().transferencia.clabe));

  protected cambiarCaja<K extends keyof CajaConfig>(i: number, campo: K, valor: CajaConfig[K] | string): void {
    const limpio = campo === 'fondo' ? Math.max(0, Number(valor) || 0) : valor;
    const cajas = this.c().cajas.map((k, j) => (j === i ? { ...k, [campo]: limpio } : k));
    this.s.cambiar('cajas', cajas);
  }

  protected agregarCaja(): void {
    // Siguiente número libre: "Caja 02", "Caja 03"… sin chocar con una existente
    const usados = new Set(this.c().cajas.map((k) => k.nombre.trim().toLowerCase()));
    let n = this.c().cajas.length + 1;
    while (usados.has(`caja ${String(n).padStart(2, '0')}`)) n++;
    const fondo = this.c().cajas[0]?.fondo ?? 1000;
    this.s.cambiar('cajas', [...this.c().cajas, { nombre: `Caja ${String(n).padStart(2, '0')}`, ubicacion: '', fondo, turnos: 'Matutino · Vespertino', terminal: '', activa: true }]);
    this.editando.set(this.c().cajas.length - 1);
  }

  /** Una caja nueva que aún no se guarda se quita; una guardada se desactiva (conserva sus cortes). */
  protected quitarOActivar(i: number): void {
    const k = this.c().cajas[i];
    if (!k.id) {
      this.s.cambiar('cajas', this.c().cajas.filter((_, j) => j !== i));
      this.editando.set(null);
      return;
    }
    this.cambiarCaja(i, 'activa', !k.activa);
  }

  protected escribirClabe(valor: string): void {
    this.s.campo('transferencia', 'clabe', valor.replace(/\D/g, '').slice(0, 18));
  }
}
