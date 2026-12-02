import { Component, effect, inject, signal } from '@angular/core';

import { CargaService } from '../../api/carga';

/**
 * Aviso global "Guardando…": mientras se guarda algo en el servidor, una capa transparente cubre la
 * pantalla y no deja volver a pulsar el botón. Si tarda más de un instante, se muestra el aviso
 * (así los guardados rápidos no parpadean).
 */
@Component({
  selector: 'app-cargando',
  standalone: true,
  template: `
    @if (carga.ocupado()) {
      <div class="capa" [class.capa--visible]="visible()" role="status" aria-live="polite" aria-busy="true">
        @if (visible()) {
          <div class="aviso">
            <span class="giro" aria-hidden="true"></span>
            <span>Guardando… espera un momento</span>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .capa { position: fixed; inset: 0; z-index: 1000; display: grid; place-items: center; cursor: progress; background: transparent; transition: background 0.15s; }
    .capa--visible { background: rgba(10, 25, 36, 0.25); }
    .aviso { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-radius: 12px; background: var(--color-superficie, #fff); box-shadow: 0 10px 30px rgba(23, 55, 78, 0.25); font-size: 14px; font-weight: 600; color: var(--color-marino, #17374e); }
    .giro { width: 20px; height: 20px; border: 3px solid var(--color-primario-suave, #d9eef1); border-top-color: var(--color-primario, #0a7e8c); border-radius: 999px; animation: girar 0.8s linear infinite; }
    @keyframes girar { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .giro { animation-duration: 2.4s; } }
  `,
})
export class CargandoComponent {
  protected readonly carga = inject(CargaService);
  /** El aviso aparece si el guardado tarda más de 300 ms; los clics se bloquean desde el inicio. */
  protected readonly visible = signal(false);

  constructor() {
    // Con el botón enfocado, Enter o la barra espaciadora lo volverían a pulsar: también se bloquean
    if (typeof document !== 'undefined') {
      document.addEventListener(
        'keydown',
        (e) => {
          if (this.carga.ocupado() && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            e.stopPropagation();
          }
        },
        true,
      );
    }

    let espera: ReturnType<typeof setTimeout> | undefined;
    effect(
      () => {
        clearTimeout(espera);
        if (this.carga.ocupado()) espera = setTimeout(() => this.visible.set(true), 300);
        else this.visible.set(false);
      },
      { allowSignalWrites: true },
    );
  }
}
