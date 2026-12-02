import { ChangeDetectionStrategy, Component, forwardRef, input, model, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface PreguntaOpcion {
  clave: string;
  texto: string;
}

/** Ícono de cada pregunta del catálogo del backend (App\Support\SecurityQuestions). */
const ICONOS: Record<string, string> = {
  first_pet: 'mascota',
  birth_city: 'ciudad',
  first_school: 'escuela',
  childhood_friend: 'amigo',
  favorite_teacher: 'maestro',
  first_job: 'trabajo',
};

let siguiente = 0;

/**
 * Elige la pregunta secreta con tarjetas (radios nativos: flechas del teclado y lector de pantalla).
 * Sirve con formularios reactivos (formControlName) o con [(valor)].
 */
@Component({
  selector: 'app-selector-pregunta',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SelectorPreguntaComponent), multi: true }],
  template: `
    <div class="opciones" role="radiogroup" [attr.aria-labelledby]="etiquetaId()" [attr.aria-invalid]="error() || null">
      @for (p of preguntas(); track p.clave) {
        <label class="opcion" [class.opcion--elegida]="valor() === p.clave" [class.opcion--error]="error()">
          <input
            type="radio"
            class="opcion__radio"
            [name]="nombre"
            [value]="p.clave"
            [checked]="valor() === p.clave"
            [disabled]="deshabilitado()"
            (change)="elegir(p.clave)"
            (blur)="alTocar()"
          />
          <span class="opcion__icono"><span class="icono" [style.--icono]="'url(assets/preguntas/' + icono(p.clave) + '.svg)'"></span></span>
          <span class="opcion__texto">{{ p.texto }}</span>
          <span class="opcion__marca" aria-hidden="true"></span>
        </label>
      } @empty {
        @for (_ of [1, 2, 3, 4]; track $index) { <span class="opcion opcion--cargando" aria-hidden="true"></span> }
      }
    </div>
  `,
  styles: `
    :host { display: block; }
    .opciones { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
    .opcion {
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 52px;
      padding: 8px 12px 8px 8px;
      border: 1px solid var(--color-borde);
      border-radius: 10px;
      background: var(--color-superficie);
      cursor: pointer;
      transition: border-color 0.15s, background-color 0.15s, box-shadow 0.15s;
    }
    .opcion:hover { border-color: var(--color-borde-control); background: var(--color-neutro-suave); }
    .opcion:focus-within { box-shadow: 0 0 0 2px var(--color-primario-suave), 0 0 0 3px var(--color-primario); }
    .opcion--elegida, .opcion--elegida:hover { border-color: var(--color-primario); background: var(--color-primario-suave); box-shadow: inset 0 0 0 0.5px var(--color-primario); }
    .opcion--error:not(.opcion--elegida) { border-color: var(--color-peligro); }
    /* El radio real cubre toda la tarjeta, invisible: se elige con un clic en cualquier parte y sigue el teclado. */
    .opcion__radio { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
    .opcion__icono {
      display: grid;
      place-items: center;
      flex-shrink: 0;
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background: var(--color-neutro-suave);
      color: var(--color-texto-secundario);
      transition: background-color 0.15s, color 0.15s;
    }
    .opcion__icono .icono { width: 18px; height: 18px; }
    .opcion--elegida .opcion__icono { background: var(--color-primario); color: #fff; }
    .opcion__texto { flex: 1; font-size: 13px; line-height: 1.35; color: var(--color-marino); }
    .opcion--elegida .opcion__texto { font-weight: 600; }
    .opcion__marca {
      flex-shrink: 0;
      width: 18px;
      height: 18px;
      border: 1.5px solid var(--color-borde-control);
      border-radius: 999px;
      transition: border-color 0.15s, border-width 0.15s;
    }
    .opcion--elegida .opcion__marca { border: 5px solid var(--color-primario); background: #fff; }
    .opcion--cargando { min-height: 52px; cursor: default; background: var(--color-neutro-suave); border-color: transparent; animation: pulso 1.2s ease-in-out infinite; }
    @keyframes pulso { 50% { opacity: 0.5; } }
    @media (prefers-reduced-motion: reduce) { .opcion, .opcion__icono, .opcion__marca { transition: none; } .opcion--cargando { animation: none; } }
  `,
})
export class SelectorPreguntaComponent implements ControlValueAccessor {
  readonly preguntas = input<PreguntaOpcion[]>([]);
  /** id del texto que nombra al grupo (la etiqueta del campo). */
  readonly etiquetaId = input<string>();
  readonly error = input(false);
  readonly valor = model('');

  protected readonly nombre = `pregunta-secreta-${++siguiente}`;
  protected readonly deshabilitado = signal(false);

  private alCambiar: (valor: string) => void = () => {};
  protected alTocar: () => void = () => {};

  protected icono(clave: string): string {
    return ICONOS[clave] ?? 'escuela';
  }

  protected elegir(clave: string): void {
    this.valor.set(clave);
    this.alCambiar(clave);
  }

  writeValue(valor: string | null): void {
    this.valor.set(valor ?? '');
  }

  registerOnChange(fn: (valor: string) => void): void {
    this.alCambiar = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.alTocar = fn;
  }

  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitado.set(deshabilitado);
  }
}
