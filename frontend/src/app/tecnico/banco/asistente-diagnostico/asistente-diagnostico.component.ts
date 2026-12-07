import { Component, inject, input, output, signal } from '@angular/core';
import { NIVELES_MANO_OBRA } from '../../../cajera/ordenes/ordenes.api';
import { AsistenteIaService, PROBABILIDAD, SugerenciaDiagnostico, textoMinutos } from '../../../compartido/asistente-ia/asistente-ia.service';

/** Lo que se pasa al formulario de diagnóstico al usar una falla sugerida. */
export interface DiagnosticoSugerido {
  texto: string;
  causa: string | null;
  /** "bajo" | "medio" | "alto" (el select de mano de obra) */
  nivel: string | null;
  tiempo: string | null;
  piezas: { sku: string; cantidad: number }[];
}

/**
 * T3.1 · Asistente de IA del diagnóstico: con la falla reportada y lo que el técnico ya escribió,
 * sugiere las fallas más probables con sus piezas. El técnico elige una y la corrige antes de enviar.
 */
@Component({
  selector: 'app-asistente-diagnostico',
  standalone: true,
  templateUrl: './asistente-diagnostico.component.html',
  styleUrls: ['../banco-comun.css', './asistente-diagnostico.component.css'],
})
export class AsistenteDiagnosticoComponent {
  private readonly ia = inject(AsistenteIaService);

  readonly folio = input.required<string>();
  /** Lo que el técnico lleva escrito en "Falla encontrada": se manda como hallazgos. */
  readonly hallazgos = input('');
  readonly usar = output<DiagnosticoSugerido>();

  protected readonly probabilidad = PROBABILIDAD;
  protected readonly textoMinutos = textoMinutos;
  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly sugerencia = signal<SugerenciaDiagnostico | null>(null);
  /** Índice de la falla que ya se pasó al formulario. */
  protected readonly usada = signal<number | null>(null);

  protected pedir(): void {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set(null);
    this.ia.sugerirDiagnostico(this.folio(), this.hallazgos()).subscribe((r) => {
      this.cargando.set(false);
      if (!r.ok) {
        this.error.set(r.mensaje);
        return;
      }
      this.sugerencia.set(r.datos);
      this.usada.set(null);
    });
  }

  /** La falla más probable usa el diagnóstico redactado por la IA; las demás, su propia descripción. */
  protected usarFalla(i: number): void {
    const s = this.sugerencia();
    if (!s) return;
    const falla = s.faults[i];
    this.usada.set(i);
    this.usar.emit({
      texto: i === 0 && s.diagnosis ? s.diagnosis : falla.description,
      causa: s.failure_cause,
      nivel: s.labor_level ? (NIVELES_MANO_OBRA[s.labor_level.id] ?? null) : null,
      tiempo: s.estimated_minutes ? textoMinutos(s.estimated_minutes) : null,
      piezas: falla.parts.map((p) => ({ sku: p.sku, cantidad: 1 })),
    });
  }

  protected cerrar(): void {
    this.sugerencia.set(null);
    this.error.set(null);
  }
}
